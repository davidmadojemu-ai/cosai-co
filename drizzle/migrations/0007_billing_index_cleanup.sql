DROP INDEX IF EXISTS public.cosai_payment_records_user_idx;
DROP INDEX IF EXISTS public.cosai_credit_ledger_user_idx;
CREATE INDEX IF NOT EXISTS cosai_subscriptions_package_idx ON public.cosai_subscriptions(package_id);