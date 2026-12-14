# Guest-first progress with an optional Account

Learners can start studying with no sign-up, and their progress is saved in the browser. Creating an Account is optional: it syncs progress across devices and is what a future paid tier would attach to. We chose this over a required sign-up to cut the friction of a first visit.

## Consequences

- Progress needs a local store and a server store that can be merged. When a Guest signs in to an Account that already has progress, the two must be combined without silently losing Reviews.
- The browser's copy stays the one the app reads and writes, also for Account holders; a sync engine keeps it in step with Supabase. One rule serves both syncing and the Guest → Account merge: every Review is kept (matched by its UUID), and for each Card the most recently reviewed copy wins.
