CREATE TABLE public.cosai_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL CHECK (length(user_id) BETWEEN 1 AND 255),
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  description text NOT NULL DEFAULT '' CHECK (length(description) <= 300),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cosai_projects_user_idx ON public.cosai_projects(user_id, updated_at DESC);
ALTER TABLE public.cosai_projects ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.cosai_projects FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.cosai_projects TO service_role;

ALTER TABLE public.cosai_scripts
  ADD COLUMN project_id uuid REFERENCES public.cosai_projects(id) ON DELETE SET NULL;
CREATE INDEX cosai_scripts_project_idx ON public.cosai_scripts(project_id) WHERE project_id IS NOT NULL;