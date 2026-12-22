CREATE OR REPLACE FUNCTION public.cosai_spend_credits(p_user_id text, p_event_key text, p_amount integer, p_reason text, p_actor text)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
 IF p_user_id NOT LIKE 'cloud:%' OR p_amount NOT BETWEEN 1 AND 100 OR length(p_event_key) NOT BETWEEN 3 AND 120 OR length(p_reason) NOT BETWEEN 3 AND 120 OR length(p_actor) NOT BETWEEN 3 AND 60 THEN RAISE EXCEPTION 'Invalid credit spend'; END IF;
 UPDATE public.cosai_credit_wallets SET balance=balance-p_amount,updated_at=now() WHERE user_id=p_user_id AND balance-reserved>=p_amount;
 IF NOT FOUND THEN RETURN false; END IF;
 INSERT INTO public.cosai_credit_ledger(event_key,user_id,delta,reason,actor_id) VALUES(p_event_key,p_user_id,-p_amount,p_reason,p_actor);
 RETURN true;
END $function$;

CREATE OR REPLACE FUNCTION public.cosai_refund_spent_credits(p_user_id text, p_event_key text, p_reason text)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE s public.cosai_credit_ledger;
BEGIN
 SELECT * INTO s FROM public.cosai_credit_ledger WHERE event_key=p_event_key AND user_id=p_user_id AND delta<0 FOR UPDATE;
 IF NOT FOUND THEN RETURN false; END IF;
 INSERT INTO public.cosai_credit_ledger(event_key,user_id,delta,reason,actor_id) VALUES('refund:'||p_event_key,p_user_id,-s.delta,p_reason,s.actor_id) ON CONFLICT(event_key) DO NOTHING;
 IF NOT FOUND THEN RETURN false; END IF;
 UPDATE public.cosai_credit_wallets SET balance=balance-s.delta,updated_at=now() WHERE user_id=p_user_id;
 RETURN true;
END $function$;

REVOKE ALL ON FUNCTION public.cosai_spend_credits(text,text,integer,text,text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.cosai_refund_spent_credits(text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cosai_spend_credits(text,text,integer,text,text) TO service_role;
GRANT EXECUTE ON FUNCTION public.cosai_refund_spent_credits(text,text,text) TO service_role;