# Project architecture
- Keep researched SAT additions in a typed data module included in the main vocabulary array so search, tests, and feed share the same entries.
- Feed refresh replaces the queue and session recency only, never persisted learning progress; keep source filtering separate from refreshing.
- Store user-owned class lists and per-card progress in vocabulary_decks with owner RLS; atomic card ratings prevent concurrent study from overwriting other cards.
- Extract documents in the browser and send only text to authenticated card-generation functions; do not retain originals, and validate editable cards before saving.
- Keep legacy payment management for cancellation and refunds, but do not expose new subscription checkout or premium study gates.
- Scope public-home palette tokens to `.lexiq-home` so homepage styling does not change study screens.
- Render Nox as one stationary original image; do not add wing overlays or motion wrappers, to avoid duplicated anatomy and unwanted movement.