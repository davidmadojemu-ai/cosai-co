CREATE TABLE public.admin_sessions (
  token_hash text PRIMARY KEY CHECK (token_hash ~ '^[a-f0-9]{64}$'),
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.admin_sessions TO service_role;
REVOKE ALL ON public.admin_sessions FROM PUBLIC, anon, authenticated;
ALTER TABLE public.admin_sessions ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.admin_sessions IS 'Server-only active owner sessions; only irreversible token fingerprints are stored. Removing a session invalidates retained cookie copies.';