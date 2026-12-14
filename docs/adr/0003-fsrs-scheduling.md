# FSRS schedules every Card

Every Card, kana included, is scheduled with FSRS, the algorithm that is now Anki's default. We chose it over SM-2 (less accurate) and WaniKani-style fixed intervals (easy to read, but crude). Because FSRS state is just numbers, the Stage shown to Learners (New, Learning, Familiar, Mastered) is worked out from that state rather than stored.

## Consequences

- Each Card's saved scheduling state is in FSRS's format, so changing the algorithm later would mean converting every Learner's history.
- Torii uses ts-fsrs 6 with the FSRS-7 model and Anki's learning steps (1 and 10 minutes for new Cards, 10 minutes after a lapse). The saved state is ts-fsrs's own card record, with dates as ISO strings.
