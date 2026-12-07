CREATE OR REPLACE FUNCTION public.family_creation_open()
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'recordings_card_recorder_key'
      AND conrelid = 'public.recordings'::regclass
  )
$$;
REVOKE EXECUTE ON FUNCTION public.family_creation_open() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.family_creation_open() TO service_role;