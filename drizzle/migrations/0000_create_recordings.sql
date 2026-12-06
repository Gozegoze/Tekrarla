CREATE TABLE public.recordings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id text NOT NULL,
  file_path text NOT NULL,
  recorder_name text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.recordings TO anon, authenticated;
GRANT ALL ON public.recordings TO service_role;

ALTER TABLE public.recordings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read recordings"
ON public.recordings FOR SELECT TO anon, authenticated
USING (true);

CREATE INDEX recordings_card_created_idx ON public.recordings (card_id, created_at DESC);