-- REVIEWED ADDITIVE SETUP FOR THE OWNER'S EXISTING EXTERNAL DATABASE ONLY.
-- Not applied by Lovable Cloud migrations. No waitlist rows are changed.
-- Clerk identity is verified by application server functions. Browser roles get no access.
BEGIN;
CREATE TABLE IF NOT EXISTS public.cosai_projects (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text NOT NULL,
 name text NOT NULL CHECK(length(name) BETWEEN 1 AND 200), description text NOT NULL DEFAULT '',
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(id,user_id)
);
GRANT ALL ON public.cosai_projects TO service_role;
REVOKE ALL ON public.cosai_projects FROM anon, authenticated;
ALTER TABLE public.cosai_projects ENABLE ROW LEVEL SECURITY;
CREATE TABLE IF NOT EXISTS public.cosai_scripts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text NOT NULL, project_id uuid,
 title text NOT NULL, input jsonb NOT NULL, content jsonb NOT NULL,
 humanized_script text, translations jsonb NOT NULL DEFAULT '{}'::jsonb,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(project_id,user_id) REFERENCES public.cosai_projects(id,user_id)
);
GRANT ALL ON public.cosai_scripts TO service_role;
REVOKE ALL ON public.cosai_scripts FROM anon, authenticated;
ALTER TABLE public.cosai_scripts ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS cosai_scripts_owner_updated ON public.cosai_scripts(user_id,updated_at DESC,id);
CREATE TABLE IF NOT EXISTS public.cosai_wallets (
 user_id text PRIMARY KEY, balance integer NOT NULL DEFAULT 0 CHECK(balance>=0),
 reserved integer NOT NULL DEFAULT 0 CHECK(reserved>=0 AND reserved<=balance), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.cosai_wallets TO service_role;
REVOKE ALL ON public.cosai_wallets FROM anon, authenticated;
ALTER TABLE public.cosai_wallets ENABLE ROW LEVEL SECURITY;
CREATE TABLE IF NOT EXISTS public.cosai_action_costs (
 action text PRIMARY KEY, credits integer NOT NULL CHECK(credits>0)
);
GRANT ALL ON public.cosai_action_costs TO service_role;
REVOKE ALL ON public.cosai_action_costs FROM anon, authenticated;
ALTER TABLE public.cosai_action_costs ENABLE ROW LEVEL SECURITY;
INSERT INTO public.cosai_action_costs VALUES ('short-script',1),('long-script',3),('humanize',1),('translate',1),('rewrite',1),('research',1) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS public.cosai_ai_requests (
 id uuid PRIMARY KEY, user_id text NOT NULL, action text NOT NULL REFERENCES public.cosai_action_costs(action),
 usage_month date NOT NULL, status text NOT NULL CHECK(status IN ('pending','success','failed')),
 uses_free boolean NOT NULL, credit_cost integer NOT NULL CHECK(credit_cost>=0),
 provider text NOT NULL DEFAULT 'google', model text NOT NULL DEFAULT 'google/gemini-3.8-flash',
 input_tokens bigint, output_tokens bigint, script_id uuid REFERENCES public.cosai_scripts(id),
 created_at timestamptz NOT NULL DEFAULT now(), completed_at timestamptz
);
GRANT ALL ON public.cosai_ai_requests TO service_role;
REVOKE ALL ON public.cosai_ai_requests FROM anon, authenticated;
ALTER TABLE public.cosai_ai_requests ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS cosai_ai_owner_month ON public.cosai_ai_requests(user_id,usage_month,status);
CREATE TABLE IF NOT EXISTS public.cosai_packages (
 id text PRIMARY KEY, name text NOT NULL, credits integer NOT NULL CHECK(credits>0),
 usd_subunits integer CHECK(usd_subunits>0), ngn_subunits integer CHECK(ngn_subunits>0),
 enabled boolean NOT NULL DEFAULT false
);
GRANT ALL ON public.cosai_packages TO service_role;
REVOKE ALL ON public.cosai_packages FROM anon, authenticated;
ALTER TABLE public.cosai_packages ENABLE ROW LEVEL SECURITY;
-- Provisional USD prices only; no invented NGN conversion; disabled until approved.
INSERT INTO public.cosai_packages(id,name,credits,usd_subunits) VALUES
 ('starter','Starter',20,499),('creator','Creator',50,999),('pro','Pro',120,1999),('studio','Studio',280,3999) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS public.cosai_payments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text NOT NULL, reference text NOT NULL UNIQUE,
 package_id text NOT NULL REFERENCES public.cosai_packages(id), credits integer NOT NULL CHECK(credits>0),
 amount integer NOT NULL CHECK(amount>0), currency text NOT NULL CHECK(currency IN ('NGN','USD')),
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','failed','paid')),
 access_code text, authorization_url text, provider_transaction_id text UNIQUE,
 created_at timestamptz NOT NULL DEFAULT now(), paid_at timestamptz
);
GRANT ALL ON public.cosai_payments TO service_role;
REVOKE ALL ON public.cosai_payments FROM anon, authenticated;
ALTER TABLE public.cosai_payments ENABLE ROW LEVEL SECURITY;
CREATE TABLE IF NOT EXISTS public.cosai_credit_transactions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text NOT NULL, amount integer NOT NULL,
 description text NOT NULL, request_id uuid UNIQUE REFERENCES public.cosai_ai_requests(id),
 payment_id uuid UNIQUE REFERENCES public.cosai_payments(id), created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.cosai_credit_transactions TO service_role;
REVOKE ALL ON public.cosai_credit_transactions FROM anon, authenticated;
ALTER TABLE public.cosai_credit_transactions ENABLE ROW LEVEL SECURITY;
-- Service-only RPCs. Serialize every account's credit/free allocation on its wallet row.
CREATE OR REPLACE FUNCTION public.cosai_reserve_ai(p_user text,p_id uuid,p_action text)
RETURNS jsonb LANGUAGE plpgsql SET search_path=public AS $$
DECLARE w public.cosai_wallets; r public.cosai_ai_requests; m date := date_trunc('month',now() AT TIME ZONE 'UTC')::date; n integer; c integer; free boolean;
BEGIN
 INSERT INTO public.cosai_wallets(user_id) VALUES(p_user) ON CONFLICT DO NOTHING;
 SELECT * INTO w FROM public.cosai_wallets WHERE user_id=p_user FOR UPDATE;
 SELECT * INTO r FROM public.cosai_ai_requests WHERE id=p_id;
 IF FOUND THEN
  IF r.user_id<>p_user THEN RAISE EXCEPTION 'Request unavailable'; END IF;
  RETURN jsonb_build_object('status',r.status,'scriptId',r.script_id,'requestId',r.id);
 END IF;
 SELECT count(*) INTO n FROM public.cosai_ai_requests WHERE user_id=p_user AND usage_month=m AND uses_free AND status IN ('pending','success');
 free := p_action IN ('short-script','long-script') AND n<2;
 SELECT credits INTO c FROM public.cosai_action_costs WHERE action=p_action;
 IF c IS NULL THEN RAISE EXCEPTION 'Action unavailable'; END IF;
 IF free THEN c:=0; END IF;
 IF w.balance-w.reserved<c THEN RETURN jsonb_build_object('status','limit'); END IF;
 INSERT INTO public.cosai_ai_requests(id,user_id,action,usage_month,status,uses_free,credit_cost) VALUES(p_id,p_user,p_action,m,'pending',free,c);
 UPDATE public.cosai_wallets SET reserved=reserved+c,updated_at=now() WHERE user_id=p_user;
 RETURN jsonb_build_object('status','reserved','requestId',p_id,'creditCost',c,'usesFree',free);
END $$;
REVOKE ALL ON FUNCTION public.cosai_reserve_ai(text,uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cosai_reserve_ai(text,uuid,text) TO service_role;
CREATE OR REPLACE FUNCTION public.cosai_fail_ai(p_user text,p_id uuid)
RETURNS void LANGUAGE plpgsql SET search_path=public AS $$
DECLARE r public.cosai_ai_requests;
BEGIN
 PERFORM 1 FROM public.cosai_wallets WHERE user_id=p_user FOR UPDATE;
 SELECT * INTO r FROM public.cosai_ai_requests WHERE id=p_id AND user_id=p_user FOR UPDATE;
 IF NOT FOUND OR r.status<>'pending' THEN RETURN; END IF;
 UPDATE public.cosai_wallets SET reserved=reserved-r.credit_cost,updated_at=now() WHERE user_id=p_user;
 UPDATE public.cosai_ai_requests SET status='failed',completed_at=now() WHERE id=p_id;
END $$;
REVOKE ALL ON FUNCTION public.cosai_fail_ai(text,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cosai_fail_ai(text,uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.cosai_finish_ai(p_user text,p_id uuid,p_input jsonb,p_content jsonb,p_title text,p_humanized text,p_project uuid DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SET search_path=public AS $$
DECLARE r public.cosai_ai_requests; sid uuid;
BEGIN
 PERFORM 1 FROM public.cosai_wallets WHERE user_id=p_user FOR UPDATE;
 SELECT * INTO r FROM public.cosai_ai_requests WHERE id=p_id AND user_id=p_user FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Request unavailable'; END IF;
 IF r.status='success' THEN RETURN r.script_id; END IF;
 IF r.status<>'pending' THEN RAISE EXCEPTION 'Request already ended'; END IF;
 INSERT INTO public.cosai_scripts(user_id,project_id,title,input,content,humanized_script) VALUES(p_user,p_project,p_title,p_input,p_content,p_humanized) RETURNING id INTO sid;
 UPDATE public.cosai_wallets SET balance=balance-r.credit_cost,reserved=reserved-r.credit_cost,updated_at=now() WHERE user_id=p_user;
 IF r.credit_cost>0 THEN INSERT INTO public.cosai_credit_transactions(user_id,amount,description,request_id) VALUES(p_user,-r.credit_cost,r.action,p_id); END IF;
 UPDATE public.cosai_ai_requests SET status='success',script_id=sid,completed_at=now() WHERE id=p_id;
 RETURN sid;
END $$;
REVOKE ALL ON FUNCTION public.cosai_finish_ai(text,uuid,jsonb,jsonb,text,text,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cosai_finish_ai(text,uuid,jsonb,jsonb,text,text,uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.cosai_credit_payment(p_reference text,p_transaction text,p_amount integer,p_currency text)
RETURNS boolean LANGUAGE plpgsql SET search_path=public AS $$
DECLARE p public.cosai_payments;
BEGIN
 SELECT * INTO p FROM public.cosai_payments WHERE reference=p_reference FOR UPDATE;
 IF NOT FOUND OR p.amount<>p_amount OR p.currency<>p_currency THEN RETURN false; END IF;
 IF p.status='paid' THEN RETURN true; END IF;
 INSERT INTO public.cosai_wallets(user_id,balance) VALUES(p.user_id,p.credits) ON CONFLICT(user_id) DO UPDATE SET balance=cosai_wallets.balance+EXCLUDED.balance,updated_at=now();
 INSERT INTO public.cosai_credit_transactions(user_id,amount,description,payment_id) VALUES(p.user_id,p.credits,'Verified Paystack credit purchase',p.id);
 UPDATE public.cosai_payments SET status='paid',provider_transaction_id=p_transaction,paid_at=now() WHERE id=p.id;
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.cosai_credit_payment(text,text,integer,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cosai_credit_payment(text,text,integer,text) TO service_role;
COMMIT;
