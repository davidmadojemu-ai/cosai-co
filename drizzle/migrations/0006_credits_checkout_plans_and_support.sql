ALTER TABLE public.cosai_credit_packages
  ADD COLUMN kind text NOT NULL DEFAULT 'pack' CHECK (kind IN ('pack','monthly','annual')),
  ADD COLUMN price_id text UNIQUE;
UPDATE public.cosai_credit_packages SET price_id = id || '_pack', enabled = true;
INSERT INTO public.cosai_credit_packages(id,name,credits,amount_cents,currency,enabled,kind,price_id) VALUES
 ('starter-monthly','Starter',25,499,'USD',true,'monthly','starter_monthly'),
 ('creator-monthly','Creator',60,999,'USD',true,'monthly','creator_monthly'),
 ('pro-monthly','Pro',150,1999,'USD',true,'monthly','pro_monthly'),
 ('studio-monthly','Studio',350,3999,'USD',true,'monthly','studio_monthly'),
 ('starter-annual','Starter',300,4790,'USD',true,'annual','starter_annual'),
 ('creator-annual','Creator',720,9590,'USD',true,'annual','creator_annual'),
 ('pro-annual','Pro',1800,19190,'USD',true,'annual','pro_annual'),
 ('studio-annual','Studio',4200,38390,'USD',true,'annual','studio_annual');

ALTER TABLE public.cosai_payment_records
  ADD COLUMN environment text NOT NULL DEFAULT 'live' CHECK (environment IN ('sandbox','live')),
  ADD COLUMN subscription_id text;
CREATE INDEX cosai_payment_records_user_idx ON public.cosai_payment_records(user_id, created_at DESC);
CREATE INDEX cosai_credit_ledger_user_idx ON public.cosai_credit_ledger(user_id, created_at DESC);

CREATE TABLE public.cosai_subscriptions (
  subscription_id text PRIMARY KEY CHECK (length(subscription_id) BETWEEN 1 AND 100),
  user_id text NOT NULL CHECK (length(user_id) BETWEEN 1 AND 255),
  package_id text REFERENCES public.cosai_credit_packages(id),
  status text NOT NULL CHECK (length(status) BETWEEN 1 AND 40),
  current_period_end timestamptz,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  environment text NOT NULL CHECK (environment IN ('sandbox','live')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cosai_subscriptions_user_idx ON public.cosai_subscriptions(user_id, created_at DESC);
ALTER TABLE public.cosai_subscriptions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.cosai_subscriptions FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.cosai_subscriptions TO service_role;

CREATE TABLE public.cosai_support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL CHECK (length(user_id) BETWEEN 1 AND 255),
  email text CHECK (email IS NULL OR length(email) <= 254),
  category text NOT NULL CHECK (category IN ('account','billing','scripts','personal-data','other')),
  subject text NOT NULL CHECK (length(subject) BETWEEN 3 AND 150),
  message text NOT NULL CHECK (length(message) BETWEEN 10 AND 4000),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','answered','closed')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cosai_support_tickets_user_idx ON public.cosai_support_tickets(user_id, created_at DESC);
ALTER TABLE public.cosai_support_tickets ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.cosai_support_tickets FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.cosai_support_tickets TO service_role;

ALTER TABLE public.cosai_script_generations
  ADD COLUMN funded_by text NOT NULL DEFAULT 'free' CHECK (funded_by IN ('free','credit'));

CREATE OR REPLACE FUNCTION public.cosai_apply_verified_payment(p_reference text, p_transaction_id text, p_amount integer, p_currency text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE p public.cosai_payment_records;
BEGIN
 SELECT * INTO p FROM public.cosai_payment_records WHERE reference=p_reference FOR UPDATE;
 IF NOT FOUND OR p.amount_cents<>p_amount OR p.currency<>p_currency OR p_transaction_id IS NULL OR length(p_transaction_id)=0 THEN RETURN false; END IF;
 IF p.status='paid' THEN RETURN p.provider_transaction_id=p_transaction_id; END IF;
 INSERT INTO public.cosai_credit_wallets(user_id,balance) VALUES(p.user_id,p.credits) ON CONFLICT(user_id) DO UPDATE SET balance=cosai_credit_wallets.balance+EXCLUDED.balance,updated_at=now();
 INSERT INTO public.cosai_credit_ledger(event_key,user_id,delta,reason,actor_id,payment_reference) VALUES('payment:'||p_reference,p.user_id,p.credits,'Verified USD credit purchase','payment-verification',p_reference);
 UPDATE public.cosai_payment_records SET status='paid',provider_transaction_id=p_transaction_id,verified_at=now() WHERE reference=p_reference;
 INSERT INTO public.cosai_audit_events(event_key,actor_id,action,subject_id,outcome) VALUES('payment:'||p_reference,'payment-verification','payment_credited',p_reference,'success');
 RETURN true;
END $function$;

CREATE OR REPLACE FUNCTION public.cosai_record_verified_purchase(p_transaction_id text, p_user_id text, p_price_id text, p_amount integer, p_currency text, p_environment text, p_subscription_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE k public.cosai_credit_packages; w text; ok boolean;
BEGIN
 IF p_transaction_id IS NULL OR length(p_transaction_id) NOT BETWEEN 1 AND 100 OR p_user_id IS NULL OR p_user_id NOT LIKE 'cloud:%' OR p_environment NOT IN ('sandbox','live') THEN
  RETURN jsonb_build_object('credited',false,'reason','invalid');
 END IF;
 SELECT * INTO k FROM public.cosai_credit_packages WHERE price_id=p_price_id AND enabled;
 IF NOT FOUND THEN RETURN jsonb_build_object('credited',false,'reason','unknown_price'); END IF;
 IF k.amount_cents<>p_amount OR k.currency<>p_currency THEN RETURN jsonb_build_object('credited',false,'reason','amount_mismatch'); END IF;
 -- Test payments never reach the wallet that real scripts spend from.
 w := CASE WHEN p_environment='sandbox' THEN 'test:'||p_user_id ELSE p_user_id END;
 INSERT INTO public.cosai_payment_records(reference,user_id,package_id,amount_cents,currency,credits,status,environment,subscription_id)
  VALUES(p_transaction_id,w,k.id,k.amount_cents,k.currency,k.credits,'pending',p_environment,p_subscription_id)
  ON CONFLICT(reference) DO NOTHING;
 ok := public.cosai_apply_verified_payment(p_transaction_id,p_transaction_id,p_amount,p_currency);
 RETURN jsonb_build_object('credited',ok,'credits',k.credits,'packageId',k.id);
END $function$;
REVOKE ALL ON FUNCTION public.cosai_record_verified_purchase(text,text,text,integer,text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cosai_record_verified_purchase(text,text,text,integer,text,text,text) TO service_role;

CREATE OR REPLACE FUNCTION public.cosai_read_script_usage(p_user_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE m date := date_trunc('month', now() AT TIME ZONE 'UTC')::date; n integer; c integer;
BEGIN
 SELECT count(*)::integer INTO n FROM public.cosai_script_generations WHERE user_id=p_user_id AND usage_month=m AND funded_by='free' AND (status='completed' OR (status='pending' AND expires_at>now()));
 SELECT balance-reserved INTO c FROM public.cosai_credit_wallets WHERE user_id=p_user_id;
 RETURN jsonb_build_object('used',n,'limit',2,'remaining',greatest(0,2-n),'month',m::text,'resetDate',(m+interval '1 month')::date::text,'credits',coalesce(c,0));
END $function$;

CREATE OR REPLACE FUNCTION public.cosai_begin_script_generation(p_user_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE m date := date_trunc('month', now() AT TIME ZONE 'UTC')::date; u jsonb; r uuid; x record;
BEGIN
 IF (p_user_id NOT LIKE 'firebase:%' AND p_user_id NOT LIKE 'cloud:%') OR char_length(p_user_id) NOT BETWEEN 10 AND 137 THEN RAISE EXCEPTION 'Invalid script owner'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user_id || ':' || m::text,0));
 -- Return the credit of any paid generation that was abandoned without finishing or failing.
 FOR x IN UPDATE public.cosai_script_generations SET status='failed' WHERE user_id=p_user_id AND status='pending' AND funded_by='credit' AND expires_at<=now() RETURNING id LOOP
  UPDATE public.cosai_credit_wallets SET balance=balance+1,updated_at=now() WHERE user_id=p_user_id;
  INSERT INTO public.cosai_credit_ledger(event_key,user_id,delta,reason,actor_id) VALUES('usage-refund:'||x.id,p_user_id,1,'Script generation did not finish','script-studio') ON CONFLICT(event_key) DO NOTHING;
 END LOOP;
 u := public.cosai_read_script_usage(p_user_id);
 IF (u->>'remaining')::integer >= 1 THEN
  INSERT INTO public.cosai_script_generations(user_id,usage_month,funded_by) VALUES(p_user_id,m,'free') RETURNING id INTO r;
 ELSE
  UPDATE public.cosai_credit_wallets SET balance=balance-1,updated_at=now() WHERE user_id=p_user_id AND balance-reserved>=1;
  IF NOT FOUND THEN RETURN jsonb_build_object('allowed',false,'usage',u); END IF;
  INSERT INTO public.cosai_script_generations(user_id,usage_month,funded_by) VALUES(p_user_id,m,'credit') RETURNING id INTO r;
  INSERT INTO public.cosai_credit_ledger(event_key,user_id,delta,reason,actor_id) VALUES('usage:'||r,p_user_id,-1,'Script generation','script-studio');
 END IF;
 RETURN jsonb_build_object('allowed',true,'reservationId',r,'usage',public.cosai_read_script_usage(p_user_id));
END $function$;

CREATE OR REPLACE FUNCTION public.cosai_fail_script_generation(p_user_id text, p_reservation_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE f text;
BEGIN
 UPDATE public.cosai_script_generations SET status='failed' WHERE id=p_reservation_id AND user_id=p_user_id AND status='pending' RETURNING funded_by INTO f;
 IF f='credit' THEN
  UPDATE public.cosai_credit_wallets SET balance=balance+1,updated_at=now() WHERE user_id=p_user_id;
  INSERT INTO public.cosai_credit_ledger(event_key,user_id,delta,reason,actor_id) VALUES('usage-refund:'||p_reservation_id,p_user_id,1,'Script generation failed','script-studio') ON CONFLICT(event_key) DO NOTHING;
 END IF;
END $function$;