CREATE TABLE public.families (
  id text PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  learn_lang text NOT NULL CHECK (learn_lang IN ('tr','fr')),
  child_name text NOT NULL DEFAULT '',
  parent_name text NOT NULL DEFAULT '',
  code_salt text,
  code_hash text,
  created_by_family_id text,
  created_by_name text NOT NULL DEFAULT '',
  disabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.families TO service_role;
ALTER TABLE public.families ENABLE ROW LEVEL SECURITY;
CREATE INDEX families_created_idx ON public.families (created_by_family_id, created_at DESC);

INSERT INTO public.families (id, slug, learn_lang, child_name) VALUES ('default', 'default', 'tr', 'Ayla');

ALTER TABLE public.recordings ADD COLUMN family_id text NOT NULL DEFAULT 'default' REFERENCES public.families(id);
ALTER TABLE public.custom_cards ADD COLUMN family_id text NOT NULL DEFAULT 'default' REFERENCES public.families(id);
ALTER TABLE public.family_cards ADD COLUMN family_id text NOT NULL DEFAULT 'default' REFERENCES public.families(id);
ALTER TABLE public.recorder_events ADD COLUMN family_id text NOT NULL DEFAULT 'default' REFERENCES public.families(id);
ALTER TABLE public.upload_errors ADD COLUMN family_id text NOT NULL DEFAULT 'default' REFERENCES public.families(id);

ALTER TABLE public.recordings ADD CONSTRAINT recordings_family_card_recorder_key UNIQUE (family_id, card_id, recorder_name);
CREATE INDEX recordings_family_created_idx ON public.recordings (family_id, created_at DESC);
CREATE INDEX custom_cards_family_created_idx ON public.custom_cards (family_id, created_at);
CREATE INDEX family_cards_family_sort_idx ON public.family_cards (family_id, sort_order, created_at);
CREATE INDEX recorder_events_family_created_idx ON public.recorder_events (family_id, created_at DESC);
CREATE INDEX upload_errors_family_created_idx ON public.upload_errors (family_id, created_at DESC);

COMMENT ON COLUMN public.family_cards.relation_fr IS 'Relation, written in the helper language of the family (French for a Turkish-learning family, Turkish for a French-learning one).';
COMMENT ON COLUMN public.family_cards.intro_tr IS 'Intro sentence, in the language the family learns.';