-- GreenSkn Smart Image Capture — initial schema (Technical Spec §70–73)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enums
CREATE TYPE public.user_role AS ENUM ('administrator', 'project_lead', 'research_associate');
CREATE TYPE public.project_status AS ENUM ('Active', 'Completed', 'Archived');
CREATE TYPE public.trial_status AS ENUM ('Active', 'Completed', 'Upcoming');
CREATE TYPE public.upload_status AS ENUM ('pending', 'uploading', 'completed', 'failed');
CREATE TYPE public.audit_action AS ENUM (
  'Login', 'Image Capture', 'Image Optimization', 'Google Drive Upload',
  'Metadata Update', 'Download', 'AI Analysis'
);
CREATE TYPE public.audit_result AS ENUM ('Success', 'Failure', 'Warning');
CREATE TYPE public.fruit_type AS ENUM ('Apple', 'Mango', 'Banana', 'Avocado');

-- Profiles (extends auth.users)
CREATE TABLE public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role public.user_role NOT NULL DEFAULT 'research_associate',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  legacy_id TEXT UNIQUE,
  name TEXT NOT NULL,
  fruit_type public.fruit_type NOT NULL,
  status public.project_status NOT NULL DEFAULT 'Active',
  description TEXT,
  drive_folder_id TEXT,
  drive_folder_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.project_assignments (
  user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, project_id)
);

CREATE TABLE public.trials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  legacy_id TEXT UNIQUE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  current_observation_day INTEGER NOT NULL DEFAULT 1,
  total_observation_days INTEGER NOT NULL DEFAULT 30,
  status public.trial_status NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (project_id, code)
);

CREATE TABLE public.formulations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  legacy_id TEXT UNIQUE,
  trial_id UUID NOT NULL REFERENCES public.trials(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  chemical_type TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (trial_id, code)
);

-- Sequence counter for filename generation (§73)
CREATE TABLE public.image_sequence_counters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  trial_id UUID NOT NULL REFERENCES public.trials(id) ON DELETE CASCADE,
  formulation_id UUID NOT NULL REFERENCES public.formulations(id) ON DELETE CASCADE,
  observation_date DATE NOT NULL,
  last_sequence INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (project_id, trial_id, formulation_id, observation_date)
);

CREATE TABLE public.image_metadata (
  image_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id),
  trial_id UUID NOT NULL REFERENCES public.trials(id),
  formulation_id UUID NOT NULL REFERENCES public.formulations(id),
  observation_day INTEGER NOT NULL,
  file_name TEXT NOT NULL,
  google_drive_file_id TEXT,
  google_drive_url TEXT,
  drive_folder_path TEXT,
  original_size INTEGER,
  optimized_size INTEGER,
  compression_ratio NUMERIC(5,2),
  width INTEGER,
  height INTEGER,
  thumbnail_url TEXT,
  captured_by UUID REFERENCES public.user_profiles(id),
  capture_timestamp TIMESTAMPTZ NOT NULL,
  upload_timestamp TIMESTAMPTZ,
  upload_status public.upload_status NOT NULL DEFAULT 'pending',
  remarks TEXT,
  ai_analysis JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_image_metadata_project ON public.image_metadata(project_id);
CREATE INDEX idx_image_metadata_trial ON public.image_metadata(trial_id);
CREATE INDEX idx_image_metadata_formulation ON public.image_metadata(formulation_id);
CREATE INDEX idx_image_metadata_captured_by ON public.image_metadata(captured_by);
CREATE INDEX idx_image_metadata_capture_ts ON public.image_metadata(capture_timestamp);

CREATE TABLE public.upload_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_id UUID NOT NULL REFERENCES public.image_metadata(image_id) ON DELETE CASCADE,
  status public.upload_status NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  error_message TEXT,
  retry_count INTEGER NOT NULL DEFAULT 0,
  duration_ms INTEGER
);

CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.user_profiles(id),
  user_name TEXT,
  role public.user_role,
  action public.audit_action NOT NULL,
  details TEXT,
  project_id UUID REFERENCES public.projects(id),
  trial_id UUID REFERENCES public.trials(id),
  formulation_id UUID REFERENCES public.formulations(id),
  device_info TEXT,
  ip_address INET,
  result public.audit_result NOT NULL DEFAULT 'Success',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_logs_user ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_created ON public.audit_logs(created_at DESC);

-- Atomic sequence increment (§73)
CREATE OR REPLACE FUNCTION public.reserve_image_sequence(
  p_project_id UUID,
  p_trial_id UUID,
  p_formulation_id UUID,
  p_observation_date DATE
) RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_seq INTEGER;
BEGIN
  INSERT INTO public.image_sequence_counters (
    project_id, trial_id, formulation_id, observation_date, last_sequence
  ) VALUES (
    p_project_id, p_trial_id, p_formulation_id, p_observation_date, 1
  )
  ON CONFLICT (project_id, trial_id, formulation_id, observation_date)
  DO UPDATE SET
    last_sequence = image_sequence_counters.last_sequence + 1,
    updated_at = now()
  RETURNING last_sequence INTO v_seq;
  RETURN v_seq;
END;
$$;

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_user_profiles_updated BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_projects_updated BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_trials_updated BEFORE UPDATE ON public.trials
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_formulations_updated BEFORE UPDATE ON public.formulations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_image_metadata_updated BEFORE UPDATE ON public.image_metadata
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- RLS
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.formulations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.image_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upload_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.image_sequence_counters ENABLE ROW LEVEL SECURITY;

-- Helper: current user role
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT role FROM public.user_profiles WHERE id = auth.uid();
$$;

-- Authenticated users can read assigned projects
CREATE POLICY projects_select_assigned ON public.projects FOR SELECT TO authenticated
  USING (
    public.current_user_role() = 'administrator'
    OR EXISTS (
      SELECT 1 FROM public.project_assignments pa
      WHERE pa.project_id = projects.id AND pa.user_id = auth.uid()
    )
  );

CREATE POLICY trials_select ON public.trials FOR SELECT TO authenticated
  USING (
    public.current_user_role() = 'administrator'
    OR EXISTS (
      SELECT 1 FROM public.project_assignments pa
      WHERE pa.project_id = trials.project_id AND pa.user_id = auth.uid()
    )
  );

CREATE POLICY formulations_select ON public.formulations FOR SELECT TO authenticated
  USING (
    public.current_user_role() = 'administrator'
    OR EXISTS (
      SELECT 1 FROM public.trials t
      JOIN public.project_assignments pa ON pa.project_id = t.project_id
      WHERE t.id = formulations.trial_id AND pa.user_id = auth.uid()
    )
  );

CREATE POLICY image_metadata_select ON public.image_metadata FOR SELECT TO authenticated
  USING (
    public.current_user_role() IN ('administrator', 'project_lead', 'research_associate')
    AND (
      public.current_user_role() = 'administrator'
      OR EXISTS (
        SELECT 1 FROM public.project_assignments pa
        WHERE pa.project_id = image_metadata.project_id AND pa.user_id = auth.uid()
      )
    )
  );

CREATE POLICY audit_logs_select ON public.audit_logs FOR SELECT TO authenticated
  USING (public.current_user_role() IN ('administrator', 'project_lead'));

CREATE POLICY user_profiles_select_own ON public.user_profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.current_user_role() = 'administrator');

-- Service role bypasses RLS; API uses service role for Phase 1 read endpoints until JWT middleware (Phase 2)
