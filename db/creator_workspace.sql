-- COSAi Creator Workspace schema for the existing Neon database.
-- Review and run once in Neon after DATABASE_URL is configured. No existing tables are changed.

CREATE TABLE IF NOT EXISTS public.scripts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  topic TEXT NOT NULL,
  platform TEXT NOT NULL,
  content_format TEXT NOT NULL,
  audience TEXT NOT NULL,
  duration TEXT NOT NULL,
  tone TEXT NOT NULL,
  language TEXT NOT NULL,
  additional_instructions TEXT NOT NULL DEFAULT '',
  title_suggestions JSONB NOT NULL DEFAULT '[]'::jsonb,
  hooks JSONB NOT NULL DEFAULT '[]'::jsonb,
  introduction TEXT NOT NULL DEFAULT '',
  script TEXT NOT NULL,
  conclusion TEXT NOT NULL DEFAULT '',
  call_to_action TEXT NOT NULL DEFAULT '',
  humanized_script TEXT,
  translations JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT scripts_user_id_len CHECK (char_length(user_id) BETWEEN 1 AND 255),
  CONSTRAINT scripts_title_len CHECK (char_length(title) BETWEEN 1 AND 200),
  CONSTRAINT scripts_topic_len CHECK (char_length(topic) BETWEEN 3 AND 500)
);

CREATE INDEX IF NOT EXISTS scripts_user_updated_idx
  ON public.scripts (user_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS public.script_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  usage_month DATE NOT NULL,
  generations INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT script_usage_user_month_key UNIQUE (user_id, usage_month),
  CONSTRAINT script_usage_user_id_len CHECK (char_length(user_id) BETWEEN 1 AND 255),
  CONSTRAINT script_usage_month_start CHECK (usage_month = date_trunc('month', usage_month)::date),
  CONSTRAINT script_usage_generation_bounds CHECK (generations BETWEEN 0 AND 2)
);

CREATE INDEX IF NOT EXISTS script_usage_user_idx ON public.script_usage (user_id);
