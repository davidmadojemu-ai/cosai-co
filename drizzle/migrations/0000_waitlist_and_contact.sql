CREATE TABLE public.waitlist_signups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'website',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT waitlist_email_len CHECK (char_length(email) BETWEEN 3 AND 255)
);
CREATE UNIQUE INDEX waitlist_signups_email_key ON public.waitlist_signups (lower(email));
GRANT ALL ON public.waitlist_signups TO service_role;
ALTER TABLE public.waitlist_signups ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT contact_name_len CHECK (char_length(name) BETWEEN 1 AND 100),
  CONSTRAINT contact_email_len CHECK (char_length(email) BETWEEN 3 AND 255),
  CONSTRAINT contact_message_len CHECK (char_length(message) BETWEEN 1 AND 2000)
);
GRANT ALL ON public.contact_messages TO service_role;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Join the waitlist: returns 'joined' or 'exists'. Visitors never read the list itself.
CREATE OR REPLACE FUNCTION public.join_waitlist(_email TEXT, _source TEXT DEFAULT 'website')
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  clean TEXT := lower(trim(_email));
BEGIN
  IF clean IS NULL OR char_length(clean) > 255 OR clean !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RAISE EXCEPTION 'invalid_email';
  END IF;
  IF EXISTS (SELECT 1 FROM public.waitlist_signups WHERE lower(email) = clean) THEN
    RETURN 'exists';
  END IF;
  INSERT INTO public.waitlist_signups (email, source) VALUES (clean, left(coalesce(_source, 'website'), 40));
  RETURN 'joined';
EXCEPTION WHEN unique_violation THEN
  RETURN 'exists';
END;
$$;

CREATE OR REPLACE FUNCTION public.waitlist_count()
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$ SELECT count(*)::int FROM public.waitlist_signups $$;

CREATE OR REPLACE FUNCTION public.submit_contact_message(_name TEXT, _email TEXT, _message TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE new_id UUID;
BEGIN
  IF lower(trim(_email)) !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RAISE EXCEPTION 'invalid_email';
  END IF;
  INSERT INTO public.contact_messages (name, email, message)
  VALUES (trim(_name), lower(trim(_email)), trim(_message))
  RETURNING id INTO new_id;
  RETURN new_id;
END;
$$;

REVOKE ALL ON FUNCTION public.join_waitlist(TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.waitlist_count() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.submit_contact_message(TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.join_waitlist(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.waitlist_count() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_contact_message(TEXT, TEXT, TEXT) TO anon, authenticated;