-- Enable RLS on all tables
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CareerProfile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Experience" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Project" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Skill" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Certification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Education" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Award" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Language" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "JobDescription" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GeneratedResume" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Application" ENABLE ROW LEVEL SECURITY;

-- Helper function to get User.id from auth.uid()
CREATE OR REPLACE FUNCTION public.get_user_id() 
RETURNS TEXT AS $$
  SELECT id FROM "User" WHERE "supabaseId" = auth.uid()::text LIMIT 1;
$$ LANGUAGE sql STABLE;

-- User Policies
CREATE POLICY "Users can read own record" ON "User" FOR SELECT USING (auth.uid()::text = "supabaseId");
CREATE POLICY "Users can update own record" ON "User" FOR UPDATE USING (auth.uid()::text = "supabaseId");
CREATE POLICY "Users can insert own record" ON "User" FOR INSERT WITH CHECK (auth.uid()::text = "supabaseId");

-- CareerProfile Policies (Uses get_user_id())
CREATE POLICY "Users can read own profile" ON "CareerProfile" FOR SELECT USING ("userId" = public.get_user_id());
CREATE POLICY "Users can update own profile" ON "CareerProfile" FOR UPDATE USING ("userId" = public.get_user_id());
CREATE POLICY "Users can insert own profile" ON "CareerProfile" FOR INSERT WITH CHECK ("userId" = public.get_user_id());
CREATE POLICY "Users can delete own profile" ON "CareerProfile" FOR DELETE USING ("userId" = public.get_user_id());

-- Sub-Profile Entities (Experience, Project, Skill, etc)
-- All of these relate to CareerProfile via profileId.
-- We join back to CareerProfile to check userId.
CREATE OR REPLACE FUNCTION public.owns_profile(profile_id TEXT) 
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM "CareerProfile" 
    WHERE id = profile_id 
    AND "userId" = public.get_user_id()
  );
$$ LANGUAGE sql STABLE;

-- Experience
CREATE POLICY "Users can read own experiences" ON "Experience" FOR SELECT USING (public.owns_profile("profileId"));
CREATE POLICY "Users can insert own experiences" ON "Experience" FOR INSERT WITH CHECK (public.owns_profile("profileId"));
CREATE POLICY "Users can update own experiences" ON "Experience" FOR UPDATE USING (public.owns_profile("profileId"));
CREATE POLICY "Users can delete own experiences" ON "Experience" FOR DELETE USING (public.owns_profile("profileId"));

-- Project
CREATE POLICY "Users can read own projects" ON "Project" FOR SELECT USING (public.owns_profile("profileId"));
CREATE POLICY "Users can insert own projects" ON "Project" FOR INSERT WITH CHECK (public.owns_profile("profileId"));
CREATE POLICY "Users can update own projects" ON "Project" FOR UPDATE USING (public.owns_profile("profileId"));
CREATE POLICY "Users can delete own projects" ON "Project" FOR DELETE USING (public.owns_profile("profileId"));

-- Skill
CREATE POLICY "Users can read own skills" ON "Skill" FOR SELECT USING (public.owns_profile("profileId"));
CREATE POLICY "Users can insert own skills" ON "Skill" FOR INSERT WITH CHECK (public.owns_profile("profileId"));
CREATE POLICY "Users can update own skills" ON "Skill" FOR UPDATE USING (public.owns_profile("profileId"));
CREATE POLICY "Users can delete own skills" ON "Skill" FOR DELETE USING (public.owns_profile("profileId"));

-- Certification
CREATE POLICY "Users can read own certifications" ON "Certification" FOR SELECT USING (public.owns_profile("profileId"));
CREATE POLICY "Users can insert own certifications" ON "Certification" FOR INSERT WITH CHECK (public.owns_profile("profileId"));
CREATE POLICY "Users can update own certifications" ON "Certification" FOR UPDATE USING (public.owns_profile("profileId"));
CREATE POLICY "Users can delete own certifications" ON "Certification" FOR DELETE USING (public.owns_profile("profileId"));

-- Education
CREATE POLICY "Users can read own education" ON "Education" FOR SELECT USING (public.owns_profile("profileId"));
CREATE POLICY "Users can insert own education" ON "Education" FOR INSERT WITH CHECK (public.owns_profile("profileId"));
CREATE POLICY "Users can update own education" ON "Education" FOR UPDATE USING (public.owns_profile("profileId"));
CREATE POLICY "Users can delete own education" ON "Education" FOR DELETE USING (public.owns_profile("profileId"));

-- Award
CREATE POLICY "Users can read own awards" ON "Award" FOR SELECT USING (public.owns_profile("profileId"));
CREATE POLICY "Users can insert own awards" ON "Award" FOR INSERT WITH CHECK (public.owns_profile("profileId"));
CREATE POLICY "Users can update own awards" ON "Award" FOR UPDATE USING (public.owns_profile("profileId"));
CREATE POLICY "Users can delete own awards" ON "Award" FOR DELETE USING (public.owns_profile("profileId"));

-- Language
CREATE POLICY "Users can read own languages" ON "Language" FOR SELECT USING (public.owns_profile("profileId"));
CREATE POLICY "Users can insert own languages" ON "Language" FOR INSERT WITH CHECK (public.owns_profile("profileId"));
CREATE POLICY "Users can update own languages" ON "Language" FOR UPDATE USING (public.owns_profile("profileId"));
CREATE POLICY "Users can delete own languages" ON "Language" FOR DELETE USING (public.owns_profile("profileId"));

-- JobDescription
CREATE POLICY "Users can read own job descriptions" ON "JobDescription" FOR SELECT USING ("userId" = public.get_user_id());
CREATE POLICY "Users can insert own job descriptions" ON "JobDescription" FOR INSERT WITH CHECK ("userId" = public.get_user_id());
CREATE POLICY "Users can update own job descriptions" ON "JobDescription" FOR UPDATE USING ("userId" = public.get_user_id());
CREATE POLICY "Users can delete own job descriptions" ON "JobDescription" FOR DELETE USING ("userId" = public.get_user_id());

-- GeneratedResume
CREATE POLICY "Users can read own generated resumes" ON "GeneratedResume" FOR SELECT USING ("userId" = public.get_user_id());
CREATE POLICY "Users can insert own generated resumes" ON "GeneratedResume" FOR INSERT WITH CHECK ("userId" = public.get_user_id());
CREATE POLICY "Users can update own generated resumes" ON "GeneratedResume" FOR UPDATE USING ("userId" = public.get_user_id());
CREATE POLICY "Users can delete own generated resumes" ON "GeneratedResume" FOR DELETE USING ("userId" = public.get_user_id());

-- Application
CREATE POLICY "Users can read own applications" ON "Application" FOR SELECT USING ("userId" = public.get_user_id());
CREATE POLICY "Users can insert own applications" ON "Application" FOR INSERT WITH CHECK ("userId" = public.get_user_id());
CREATE POLICY "Users can update own applications" ON "Application" FOR UPDATE USING ("userId" = public.get_user_id());
CREATE POLICY "Users can delete own applications" ON "Application" FOR DELETE USING ("userId" = public.get_user_id());
