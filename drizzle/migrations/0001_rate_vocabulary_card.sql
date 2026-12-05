CREATE OR REPLACE FUNCTION public.rate_vocabulary_card(deck_id uuid, card_id text, rating text)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
 IF rating NOT IN ('learning','known') THEN RAISE EXCEPTION 'Invalid rating'; END IF;
 UPDATE public.vocabulary_decks SET progress = jsonb_set(progress, ARRAY[card_id], to_jsonb(rating), true)
 WHERE id = deck_id AND user_id = auth.uid() AND EXISTS (SELECT 1 FROM jsonb_array_elements(cards) c WHERE c->>'id' = card_id);
 IF NOT FOUND THEN RAISE EXCEPTION 'Card not found'; END IF;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.rate_vocabulary_card(uuid,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rate_vocabulary_card(uuid,text,text) TO authenticated, service_role;