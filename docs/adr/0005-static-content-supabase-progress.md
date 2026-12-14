# Content as static files; progress and Accounts in Supabase

Dictionary, kanji, sentence and lesson content is built from its sources into static files per JLPT Level and served with the site. Only things that belong to a Learner (Accounts, Card scheduling state, Reviews, Problem Reports) live in a database. That database is Supabase: standard Postgres, built-in sign-in, and easy to pair with Stripe later. We chose it over Firebase, whose non-relational database is harder to move away from.

## Consequences

- Fixing a word or lesson means rebuilding and redeploying the site, not editing the database.
- Progress refers to content by stable IDs (e.g. JMdict entry IDs), so rebuilding content must never renumber Cards.
