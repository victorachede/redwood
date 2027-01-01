-- Ewin on Neon. Sign-in is Neon Auth (neon_auth.user); auth.user_id() is the
-- signed-in student inside every policy. Safe to run again.

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY,
  email TEXT,
  display_name TEXT,
  exam_focus TEXT DEFAULT 'JAMB',
  focus_subjects JSONB NOT NULL DEFAULT '[]'::jsonb,
  school TEXT,
  avatar_url TEXT,
  avatar_color TEXT,
  leaderboard_opt_in BOOLEAN NOT NULL DEFAULT false,
  streak_count INT NOT NULL DEFAULT 0,
  streak_last DATE,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'voice')),
  plan_interval TEXT CHECK (plan_interval IS NULL OR plan_interval IN ('monthly', 'yearly')),
  paystack_customer_code TEXT,
  paystack_subscription_code TEXT,
  plan_updated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.tutor_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  subject_id TEXT NOT NULL,
  subject_name TEXT,
  topic TEXT NOT NULL DEFAULT '',
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, subject_id, topic)
);

CREATE TABLE IF NOT EXISTS public.practice_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  subject_id TEXT NOT NULL,
  exam TEXT NOT NULL DEFAULT 'JAMB',
  correct INT NOT NULL DEFAULT 0 CHECK (correct >= 0),
  total INT NOT NULL DEFAULT 0 CHECK (total >= correct AND total <= 200),
  timed BOOLEAN NOT NULL DEFAULT false,
  at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS practice_attempts_user_at ON public.practice_attempts (user_id, at DESC);

CREATE TABLE IF NOT EXISTS public.practice_misses (
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  subject_id TEXT NOT NULL,
  question_id TEXT NOT NULL,
  question TEXT NOT NULL,
  picked TEXT NOT NULL DEFAULT '',
  correct TEXT NOT NULL DEFAULT '',
  topic TEXT,
  at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, question_id)
);

CREATE TABLE IF NOT EXISTS public.study_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  front_key TEXT GENERATED ALWAYS AS (md5(front)) STORED,
  subject TEXT,
  source TEXT DEFAULT 'tutor' CHECK (source IN ('tutor', 'practice', 'work', 'manual')),
  due TIMESTAMPTZ NOT NULL DEFAULT now(),
  ease REAL NOT NULL DEFAULT 2.5,
  interval_days REAL NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, front_key)
);

CREATE TABLE IF NOT EXISTS public.mastery (
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  subject_id TEXT NOT NULL,
  topic TEXT NOT NULL DEFAULT '',
  score REAL NOT NULL DEFAULT 0 CHECK (score >= 0 AND score <= 100),
  level TEXT,
  error_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, subject_id, topic)
);

CREATE TABLE IF NOT EXISTS public.assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('classwork', 'homework')),
  subject_id TEXT,
  topic TEXT,
  brief TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'done', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS assignments_user_status ON public.assignments (user_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.room_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  reported_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  reported_name TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  message_text TEXT NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.generated_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id TEXT NOT NULL,
  topic TEXT NOT NULL DEFAULT '',
  exam TEXT NOT NULL DEFAULT 'JAMB' CHECK (exam = 'JAMB'),
  question TEXT NOT NULL CHECK (length(btrim(question)) >= 12),
  options JSONB NOT NULL CHECK (options ?& ARRAY['A', 'B', 'C', 'D']),
  answer TEXT NOT NULL CHECK (answer IN ('A', 'B', 'C', 'D')),
  explanation TEXT NOT NULL CHECK (length(btrim(explanation)) >= 20),
  difficulty SMALLINT NOT NULL DEFAULT 2 CHECK (difficulty BETWEEN 1 AND 3),
  verified BOOLEAN NOT NULL DEFAULT false,
  question_key TEXT GENERATED ALWAYS AS (md5(lower(btrim(question)))) STORED,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (subject_id, question_key)
);

CREATE TABLE IF NOT EXISTS public.ai_usage (
  user_id UUID NOT NULL,
  kind TEXT NOT NULL,
  day DATE NOT NULL,
  used INT NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, kind, day)
);

-- ── Who may do what ─────────────────────────────────────────────────────
-- Nothing is open to anonymous visitors. Signed-in students get their own
-- rows, and the policies below say which those are.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tutor_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_misses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mastery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tutor_sessions, public.practice_attempts,
  public.practice_misses, public.study_cards, public.mastery, public.assignments TO authenticated;
GRANT SELECT ON public.generated_questions TO authenticated;
GRANT INSERT ON public.room_reports TO authenticated;

-- A student can never write their own plan: the columns are not granted.
GRANT SELECT ON public.profiles TO authenticated;
GRANT INSERT (id, email, display_name) ON public.profiles TO authenticated;
GRANT UPDATE (id, email, display_name, exam_focus, focus_subjects, school, avatar_url, avatar_color,
  leaderboard_opt_in, streak_count, streak_last, updated_at) ON public.profiles TO authenticated;

DROP POLICY IF EXISTS profiles_own ON public.profiles;
CREATE POLICY profiles_own ON public.profiles FOR ALL TO authenticated
  USING (id = auth.user_id()::uuid) WITH CHECK (id = auth.user_id()::uuid);

DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['tutor_sessions','practice_attempts','practice_misses','study_cards','mastery','assignments'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS own_rows ON public.%I', t);
    EXECUTE format('CREATE POLICY own_rows ON public.%I FOR ALL TO authenticated USING (user_id = auth.user_id()::uuid) WITH CHECK (user_id = auth.user_id()::uuid)', t);
  END LOOP;
END $$;

DROP POLICY IF EXISTS report_others ON public.room_reports;
CREATE POLICY report_others ON public.room_reports FOR INSERT TO authenticated
  WITH CHECK (reporter_id = auth.user_id()::uuid AND reported_id <> auth.user_id()::uuid);

DROP POLICY IF EXISTS read_verified ON public.generated_questions;
CREATE POLICY read_verified ON public.generated_questions FOR SELECT TO authenticated USING (verified);

-- ── This week's board ───────────────────────────────────────────────────
-- Runs as the owner so it can add up everyone who opted in, and hands back
-- first names and totals only. Week starts Monday, Nigerian time.
CREATE OR REPLACE FUNCTION public.leaderboard_week(limit_n INT DEFAULT 50)
RETURNS TABLE (rank BIGINT, display_name TEXT, correct BIGINT, total BIGINT, accuracy INT, streak INT, is_me BOOLEAN)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp
AS $$
  SELECT rank() OVER (ORDER BY sum(a.correct) DESC, sum(a.total) ASC),
         split_part(coalesce(p.display_name, 'Student'), ' ', 1),
         sum(a.correct), sum(a.total),
         round(100.0 * sum(a.correct) / nullif(sum(a.total), 0))::int,
         p.streak_count,
         p.id = auth.user_id()::uuid
  FROM practice_attempts a
  JOIN profiles p ON p.id = a.user_id
  WHERE p.leaderboard_opt_in
    AND a.at >= (date_trunc('week', now() AT TIME ZONE 'Africa/Lagos') AT TIME ZONE 'Africa/Lagos')
  GROUP BY p.id
  ORDER BY 1
  LIMIT least(greatest(limit_n, 1), 100)
$$;
REVOKE ALL ON FUNCTION public.leaderboard_week(INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.leaderboard_week(INT) TO authenticated;

-- ── Competitive boards and public profiles ──────────────────────────────
-- All three run as the owner and hand back a first name and totals, never an
-- email or school, and only for students who joined the board.
CREATE OR REPLACE FUNCTION public.board_week(subject TEXT DEFAULT NULL, limit_n INT DEFAULT 50)
RETURNS TABLE (rank BIGINT, user_id UUID, display_name TEXT, avatar_color TEXT, correct BIGINT, total BIGINT, streak INT, is_me BOOLEAN)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp
AS $$
  SELECT rank() OVER (ORDER BY sum(a.correct) DESC, sum(a.total) ASC),
         p.id, split_part(coalesce(p.display_name, 'Student'), ' ', 1), p.avatar_color,
         sum(a.correct), sum(a.total),
         CASE WHEN p.streak_last >= (now() AT TIME ZONE 'utc')::date - 1 THEN p.streak_count ELSE 0 END,
         p.id = auth.user_id()::uuid
  FROM practice_attempts a
  JOIN profiles p ON p.id = a.user_id
  WHERE p.leaderboard_opt_in
    AND (board_week.subject IS NULL OR a.subject_id = board_week.subject)
    AND a.at >= (date_trunc('week', now() AT TIME ZONE 'Africa/Lagos') AT TIME ZONE 'Africa/Lagos')
  GROUP BY p.id
  ORDER BY 1
  LIMIT least(greatest(limit_n, 1), 100)
$$;

CREATE OR REPLACE FUNCTION public.board_flames(limit_n INT DEFAULT 50)
RETURNS TABLE (rank BIGINT, user_id UUID, display_name TEXT, avatar_color TEXT, streak INT, is_me BOOLEAN)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp
AS $$
  SELECT rank() OVER (ORDER BY p.streak_count DESC),
         p.id, split_part(coalesce(p.display_name, 'Student'), ' ', 1), p.avatar_color,
         p.streak_count, p.id = auth.user_id()::uuid
  FROM profiles p
  WHERE p.leaderboard_opt_in AND p.streak_count > 0
    AND p.streak_last >= (now() AT TIME ZONE 'utc')::date - 1
  ORDER BY 1
  LIMIT least(greatest(limit_n, 1), 100)
$$;

CREATE OR REPLACE FUNCTION public.student_profile(uid UUID)
RETURNS TABLE (display_name TEXT, avatar_color TEXT, streak INT, week_correct BIGINT, all_correct BIGINT, all_total BIGINT, joined TIMESTAMPTZ, on_board BOOLEAN, is_me BOOLEAN)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp
AS $$
  SELECT split_part(coalesce(p.display_name, 'Student'), ' ', 1), p.avatar_color,
         CASE WHEN p.streak_last >= (now() AT TIME ZONE 'utc')::date - 1 THEN p.streak_count ELSE 0 END,
         coalesce(sum(a.correct) FILTER (WHERE a.at >= (date_trunc('week', now() AT TIME ZONE 'Africa/Lagos') AT TIME ZONE 'Africa/Lagos')), 0),
         coalesce(sum(a.correct), 0), coalesce(sum(a.total), 0),
         p.created_at, p.leaderboard_opt_in, p.id = auth.user_id()::uuid
  FROM profiles p
  LEFT JOIN practice_attempts a ON a.user_id = p.id
  WHERE p.id = uid AND (p.leaderboard_opt_in OR p.id = auth.user_id()::uuid)
  GROUP BY p.id
$$;

-- The last 14 Lagos days, by subject, for one student and for whoever is asking.
-- Behind the same switch as the profile: nothing unless they joined the board.
CREATE OR REPLACE FUNCTION public.student_compare(uid UUID)
RETURNS TABLE (day DATE, subject_id TEXT, is_theirs BOOLEAN, correct BIGINT, total BIGINT)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp
AS $$
  SELECT (a.at AT TIME ZONE 'Africa/Lagos')::date, a.subject_id, w.is_theirs,
         sum(a.correct), sum(a.total)
  FROM (VALUES (student_compare.uid, true), (auth.user_id()::uuid, false)) AS w (id, is_theirs)
  JOIN practice_attempts a ON a.user_id = w.id
  WHERE EXISTS (SELECT 1 FROM profiles p WHERE p.id = student_compare.uid
                AND (p.leaderboard_opt_in OR p.id = auth.user_id()::uuid))
    AND (a.at AT TIME ZONE 'Africa/Lagos')::date > (now() AT TIME ZONE 'Africa/Lagos')::date - 14
  GROUP BY 1, 2, 3
$$;

REVOKE ALL ON FUNCTION public.student_compare(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.student_compare(UUID) TO authenticated;

REVOKE ALL ON FUNCTION public.board_week(TEXT, INT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.board_flames(INT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.student_profile(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.board_week(TEXT, INT), public.board_flames(INT), public.student_profile(UUID) TO authenticated;
