CREATE TABLE public.cosai_creator_profiles (
  user_id text PRIMARY KEY CHECK (user_id LIKE 'cloud:%' AND length(user_id) BETWEEN 10 AND 137),
  display_name text CHECK (display_name IS NULL OR length(display_name) BETWEEN 1 AND 80),
  has_photo boolean NOT NULL DEFAULT false,
  content_type text CHECK (content_type IS NULL OR content_type IN ('short','long','both')),
  niches text[] NOT NULL DEFAULT '{}' CHECK (cardinality(niches) <= 3),
  platforms text[] NOT NULL DEFAULT '{}' CHECK (cardinality(platforms) <= 4),
  onboarding_completed_at timestamptz,
  tour_completed_at timestamptz,
  checklist_dismissed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.cosai_creator_profiles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.cosai_creator_profiles FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.cosai_creator_profiles TO service_role;

CREATE POLICY "Creators read their own photo" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'creator-avatars' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Creators add their own photo" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'creator-avatars' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Creators replace their own photo" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'creator-avatars' AND (storage.foldername(name))[1] = (select auth.uid())::text)
  WITH CHECK (bucket_id = 'creator-avatars' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Creators remove their own photo" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'creator-avatars' AND (storage.foldername(name))[1] = (select auth.uid())::text);