CREATE TABLE public.custom_cards (
  id text PRIMARY KEY,
  category_id text NOT NULL,
  kind text NOT NULL DEFAULT 'word' CHECK (kind IN ('word', 'phrase')),
  tr text NOT NULL,
  fr text NOT NULL DEFAULT '',
  sound text NOT NULL DEFAULT '',
  emoji text NOT NULL DEFAULT '',
  image_path text,
  created_at timestamptz NOT NULL DEFAULT now(),
  hidden boolean NOT NULL DEFAULT false
);
GRANT ALL ON public.custom_cards TO service_role;
ALTER TABLE public.custom_cards ENABLE ROW LEVEL SECURITY;
CREATE INDEX custom_cards_created_at_idx ON public.custom_cards (created_at);

CREATE TABLE public.recorder_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  recorder_name text,
  event text NOT NULL CHECK (event IN ('open', 'name', 'upload_start', 'upload_ok', 'upload_fail')),
  card_id text NOT NULL DEFAULT '',
  mime text NOT NULL DEFAULT '',
  size bigint NOT NULL DEFAULT 0,
  user_agent text NOT NULL DEFAULT '',
  country text NOT NULL DEFAULT '',
  error text NOT NULL DEFAULT ''
);
GRANT ALL ON public.recorder_events TO service_role;
ALTER TABLE public.recorder_events ENABLE ROW LEVEL SECURITY;
CREATE INDEX recorder_events_created_at_idx ON public.recorder_events (created_at DESC);