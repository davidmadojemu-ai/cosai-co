ALTER TABLE public.cosai_scripts DROP CONSTRAINT cosai_scripts_owner;
ALTER TABLE public.cosai_scripts ADD CONSTRAINT cosai_scripts_owner CHECK ((user_id LIKE 'firebase:%' OR user_id LIKE 'cloud:%') AND char_length(user_id) BETWEEN 10 AND 137);
ALTER TABLE public.cosai_script_generations DROP CONSTRAINT cosai_script_generation_owner;
ALTER TABLE public.cosai_script_generations ADD CONSTRAINT cosai_script_generation_owner CHECK ((user_id LIKE 'firebase:%' OR user_id LIKE 'cloud:%') AND char_length(user_id) BETWEEN 10 AND 137);

CREATE OR REPLACE FUNCTION public.cosai_begin_script_generation(p_user_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE m date := date_trunc('month', now() AT TIME ZONE 'UTC')::date; u jsonb; r uuid;
BEGIN
 IF (p_user_id NOT LIKE 'firebase:%' AND p_user_id NOT LIKE 'cloud:%') OR char_length(p_user_id) NOT BETWEEN 10 AND 137 THEN RAISE EXCEPTION 'Invalid script owner'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user_id || ':' || m::text,0));
 u := public.cosai_read_script_usage(p_user_id);
 IF (u->>'remaining')::integer < 1 THEN RETURN jsonb_build_object('allowed',false,'usage',u); END IF;
 INSERT INTO public.cosai_script_generations(user_id,usage_month) VALUES(p_user_id,m) RETURNING id INTO r;
 RETURN jsonb_build_object('allowed',true,'reservationId',r,'usage',public.cosai_read_script_usage(p_user_id));
END $function$;