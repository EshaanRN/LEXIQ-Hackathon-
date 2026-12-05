CREATE TABLE public.vocabulary_decks (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL DEFAULT auth.uid(),
 title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 100),
 source_name text NOT NULL DEFAULT '',
 cards jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(cards) = 'array'),
 progress jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(progress) = 'object'),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.vocabulary_decks TO authenticated;
GRANT ALL ON public.vocabulary_decks TO service_role;
ALTER TABLE public.vocabulary_decks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students own their vocabulary lists" ON public.vocabulary_decks FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);