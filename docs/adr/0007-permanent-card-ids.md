# Card IDs are permanent and checked on every content build

A Card ID is built from its source's own key, never from its position in a list: `kana:<kana>`, `vocab:<JMdict entry ID>:meaning|reading`, `kanji:<character>:meaning|reading` and `grammar:<slug>`. The content build writes every Card ID it has ever published to `content/card-ids.lock`, and it fails if a published ID disappears. The only exception is an ID listed in `content/retired-card-ids.txt` with a reason. We chose this over generated or sequential IDs because progress in browsers and in Supabase points at these IDs. A silent renumbering would quietly attach Learners' progress to the wrong Cards or drop it.

## Consequences

- A word's JMdict entry ID is part of its identity. If JMdict merges or deletes an entry, the build stops and someone must decide whether to retire the old ID or map it to the new one.
- A word appears once, at the easiest JLPT Level that lists it, because its Card IDs can't depend on its Level.
- The lock file only grows, and an ID is never reused.
- Before launch, words shown in kana lost their reading Card (there is nothing to read). Their 1,390 reading Card IDs were retired, never served to a Learner, and can't come back under the same IDs.
