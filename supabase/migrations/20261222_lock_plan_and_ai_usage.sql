-- 1. Only the server may change a plan.
--
-- The "own profile" policies let a student update their own row, which
-- included the plan column: anyone signed in could make themselves Pro.
-- Moving down to Free is still allowed from the browser.
CREATE OR REPLACE FUNCTION public.protect_profile_plan()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.plan := 'free';
    NEW.plan_interval := NULL;
  ELSIF NEW.plan IS DISTINCT FROM OLD.plan AND NEW.plan <> 'free' THEN
    NEW.plan := OLD.plan;
    NEW.plan_interval := OLD.plan_interval;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_plan ON public.profiles;
CREATE TRIGGER protect_profile_plan
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_plan();

-- 2. Daily AI allowance, counted where every server instance can see it.
CREATE TABLE IF NOT EXISTS public.ai_usage (
  user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  day DATE NOT NULL,
  used INT NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, kind, day)
);
ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.ai_usage_take(p_user UUID, p_kind TEXT, p_day DATE, p_limit INT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  taken INT;
BEGIN
  INSERT INTO ai_usage (user_id, kind, day, used) VALUES (p_user, p_kind, p_day, 1)
  ON CONFLICT (user_id, kind, day) DO UPDATE SET used = ai_usage.used + 1
    WHERE ai_usage.used < p_limit
  RETURNING used INTO taken;
  RETURN taken IS NOT NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.ai_usage_take(UUID, TEXT, DATE, INT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_usage_take(UUID, TEXT, DATE, INT) TO service_role;
