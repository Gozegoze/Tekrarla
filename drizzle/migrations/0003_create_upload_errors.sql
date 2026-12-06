CREATE TABLE public.upload_errors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  source text NOT NULL DEFAULT 'server',
  message text NOT NULL DEFAULT '',
  mime text NOT NULL DEFAULT '',
  size_bytes bigint NOT NULL DEFAULT 0,
  user_agent text NOT NULL DEFAULT '',
  card_id text NOT NULL DEFAULT '',
  recorder_name text NOT NULL DEFAULT ''
);
GRANT ALL ON public.upload_errors TO service_role;
ALTER TABLE public.upload_errors ENABLE ROW LEVEL SECURITY;
CREATE INDEX upload_errors_created_at_idx ON public.upload_errors (created_at DESC);