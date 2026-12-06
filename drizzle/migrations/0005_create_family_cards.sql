CREATE TABLE public.family_cards (
  id text PRIMARY KEY,
  display_name text NOT NULL,
  relation_fr text NOT NULL DEFAULT '',
  intro_tr text NOT NULL DEFAULT '',
  recorder_name text NOT NULL DEFAULT '',
  photo_path text,
  sort_order integer NOT NULL DEFAULT 0,
  hidden boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.family_cards TO service_role;
ALTER TABLE public.family_cards ENABLE ROW LEVEL SECURITY;
CREATE INDEX family_cards_sort_order_idx ON public.family_cards (sort_order, created_at);