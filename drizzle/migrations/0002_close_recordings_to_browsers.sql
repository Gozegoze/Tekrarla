DROP POLICY IF EXISTS "Anyone can read recordings" ON public.recordings;
REVOKE ALL ON public.recordings FROM anon, authenticated;