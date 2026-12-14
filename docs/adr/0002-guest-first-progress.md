# Guest-first progress with an optional Account

Learners can start studying with no sign-up, and their progress is saved in the browser. Creating an Account is optional: it syncs progress across devices and is what a future paid tier would attach to. We chose this over a required sign-up to cut the friction of a first visit.

## Consequences

- Progress needs a local store and a server store that can be merged. When a Guest signs in to an Account that already has progress, the two must be combined without silently losing Reviews.
