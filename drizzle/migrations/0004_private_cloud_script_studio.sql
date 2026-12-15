CREATE TABLE public.cosai_scripts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id text NOT NULL,
 document jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT cosai_scripts_owner CHECK (user_id LIKE 'firebase:%' AND char_length(user_id) BETWEEN 10 AND 137),
 CONSTRAINT cosai_scripts_document CHECK (jsonb_typeof(document) = 'object')
);
CREATE INDEX cosai_scripts_owner_updated ON public.cosai_scripts(user_id, updated_at DESC, id DESC);
GRANT ALL ON public.cosai_scripts TO service_role;
REVOKE ALL ON public.cosai_scripts FROM PUBLIC, anon, authenticated;
ALTER TABLE public.cosai_scripts ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.cosai_script_generations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id text NOT NULL,
 usage_month date NOT NULL,
 status text NOT NULL DEFAULT 'pending',
 expires_at timestamptz NOT NULL DEFAULT now() + interval '10 minutes',
 script_id uuid REFERENCES public.cosai_scripts(id),
 created_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT cosai_script_generation_owner CHECK (user_id LIKE 'firebase:%' AND char_length(user_id) BETWEEN 10 AND 137),
 CONSTRAINT cosai_script_generation_status CHECK (status IN ('pending','completed','failed'))
);
CREATE INDEX cosai_script_generation_usage ON public.cosai_script_generations(user_id, usage_month, status);
CREATE INDEX cosai_script_generation_script ON public.cosai_script_generations(script_id);
GRANT ALL ON public.cosai_script_generations TO service_role;
REVOKE ALL ON public.cosai_script_generations FROM PUBLIC, anon, authenticated;
ALTER TABLE public.cosai_script_generations ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.cosai_read_script_usage(p_user_id text) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE m date := date_trunc('month', now() AT TIME ZONE 'UTC')::date; n integer;
BEGIN
 SELECT count(*)::integer INTO n FROM public.cosai_script_generations WHERE user_id=p_user_id AND usage_month=m AND (status='completed' OR (status='pending' AND expires_at>now()));
 RETURN jsonb_build_object('used',n,'limit',2,'remaining',greatest(0,2-n),'month',m::text,'resetDate',(m+interval '1 month')::date::text);
END $$;
CREATE FUNCTION public.cosai_begin_script_generation(p_user_id text) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE m date := date_trunc('month', now() AT TIME ZONE 'UTC')::date; u jsonb; r uuid;
BEGIN
 IF p_user_id NOT LIKE 'firebase:%' OR char_length(p_user_id) NOT BETWEEN 10 AND 137 THEN RAISE EXCEPTION 'Invalid script owner'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user_id || ':' || m::text,0));
 u := public.cosai_read_script_usage(p_user_id);
 IF (u->>'remaining')::integer < 1 THEN RETURN jsonb_build_object('allowed',false,'usage',u); END IF;
 INSERT INTO public.cosai_script_generations(user_id,usage_month) VALUES(p_user_id,m) RETURNING id INTO r;
 RETURN jsonb_build_object('allowed',true,'reservationId',r,'usage',public.cosai_read_script_usage(p_user_id));
END $$;
CREATE FUNCTION public.cosai_finish_script_generation(p_user_id text,p_reservation_id uuid,p_document jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE r public.cosai_script_generations; s public.cosai_scripts;
BEGIN
 SELECT * INTO r FROM public.cosai_script_generations WHERE id=p_reservation_id AND user_id=p_user_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Generation not found'; END IF;
 IF r.status='completed' THEN SELECT * INTO s FROM public.cosai_scripts WHERE id=r.script_id AND user_id=p_user_id; RETURN to_jsonb(s); END IF;
 IF r.status<>'pending' OR r.expires_at<=now() THEN RAISE EXCEPTION 'Generation expired'; END IF;
 INSERT INTO public.cosai_scripts(user_id,document) VALUES(p_user_id,p_document) RETURNING * INTO s;
 UPDATE public.cosai_script_generations SET status='completed',script_id=s.id WHERE id=r.id;
 RETURN to_jsonb(s);
END $$;
CREATE FUNCTION public.cosai_fail_script_generation(p_user_id text,p_reservation_id uuid) RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path = public AS $$
 UPDATE public.cosai_script_generations SET status='failed' WHERE id=p_reservation_id AND user_id=p_user_id AND status='pending';
$$;
REVOKE ALL ON FUNCTION public.cosai_read_script_usage(text), public.cosai_begin_script_generation(text), public.cosai_finish_script_generation(text,uuid,jsonb), public.cosai_fail_script_generation(text,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cosai_read_script_usage(text), public.cosai_begin_script_generation(text), public.cosai_finish_script_generation(text,uuid,jsonb), public.cosai_fail_script_generation(text,uuid) TO service_role;