# Project architecture
- Keep researched SAT additions in a typed data module included in the main vocabulary array so search, tests, and feed share the same entries.
- Feed refresh replaces the queue and session recency only, never persisted learning progress; keep source filtering separate from refreshing.