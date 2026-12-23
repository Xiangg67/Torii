# Torii

Torii is a public Japanese-learning website for desktop and phone. It takes a Learner from kana through vocabulary, kanji and grammar, ordered by JLPT Level, and remembers each Learner's progress.

## Learners and structure

**Learner**:
A person studying Japanese on Torii, whether a Guest or signed in to an Account.
_Avoid_: User, student, member

**Guest**:
A Learner without an Account, whose progress lives only in their current browser.
_Avoid_: Anonymous user, visitor

**Account**:
A Learner's sign-in identity, which keeps their progress safe and in sync across devices. When a Guest signs in, their progress joins the Account: every Review is kept, and for each Card the most recently reviewed copy wins.
_Avoid_: Profile, login

**Section**:
One of the four top-level areas of study: Kana, Vocab, Kanji and Grammar. Each Section has its own tab and Theme.
_Avoid_: Module, course, category, tab (as a domain term)

**Recommended Path**:
The suggested order of study: Kana → Vocab → Kanji → Grammar. It is advice, not a lock: every Section is open to every Learner.
_Avoid_: Prerequisite, unlock chain

**Starting Point**:
The place on the Recommended Path that Torii suggests to a Learner, based on how much Japanese they say they already know.
_Avoid_: Placement, assessment result

**JLPT Level**:
One of the five Japanese-Language Proficiency Test levels, N5 (easiest) to N1 (hardest). Torii uses it to order and label content.
_Avoid_: Grade, tier, difficulty

## Studying

**Card**:
One prompt a Learner is tested on, scheduled on its own: a kana's sound, a word's meaning, a word's reading, a kanji's meaning, a kanji's reading, or a Grammar Point. A word or kanji therefore has two Cards, so knowing its meaning never hides a weak reading. A word written (or usually written) in kana has only a meaning Card, because it has no kanji to read. A Grammar Point has one Card: an Example Sentence with the Grammar Point blanked out, answered by multiple choice until the Card is Familiar and typed after that.
_Avoid_: Item, flashcard (as the general term), question

**Deck**:
A set of kana Cards (Hiragana, Katakana, Dakuten, Combinations) that a Learner can study at any time without Lessons. Each Deck introduces a few new kana per Study Day (10 by default), and the Learner can always ask for more. New kana are shown with their sound, up to five at a time, before they're tested. Kana is the only Section that uses Decks.
_Avoid_: Kana lesson, set

**Lesson**:
A short session in the Vocab, Kanji or Grammar Section that introduces a few new Cards, which then join the Review Queue. A Vocab or Kanji Lesson covers five words or kanji of one JLPT Level, most common first: the Learner meets each one, then answers each new Card until it sticks. A Grammar Lesson covers three Grammar Points in teaching order. A Lesson only starts as many words, kanji or Grammar Points as today's Daily New Limit allows; the rest wait for another Study Day.
_Avoid_: Unit, chapter

**Review**:
One attempt to answer a Card when it is due.
_Avoid_: Quiz, test, practice

**Review Queue**:
All of a Learner's Vocab, Kanji and Grammar Cards that are due now, studied together in one session.
_Avoid_: Due list, backlog

**Card ID**:
The permanent name of a Card, such as `vocab:1198180:meaning`, which a Learner's progress refers to. Never changed or reused (ADR 0007).
_Avoid_: Item ID, key

**Override**:
A Learner's claim that a typed answer Torii marked wrong was actually right, which makes the Review count as correct. Overrides are recorded.
_Avoid_: Undo, ignore answer

**Stage**:
How well a Learner knows a Card, shown as New, Learning, Familiar or Mastered. Worked out from the Card's FSRS state: Familiar once Torii expects it to be remembered for a week, Mastered once that reaches two months.
_Avoid_: Level (reserved for JLPT Level), rank, SRS level

**Study Day**:
A day as Torii counts it: it ends at 4am in the Learner's own time zone, so late-night study counts toward the day before.
_Avoid_: Calendar day, date

**Daily New Limit**:
The most new Cards a Learner is introduced to per Study Day through Lessons, across the Vocab, Kanji and Grammar Sections. Kana Decks set their own pace and don't count toward it. Reviews are never limited.
_Avoid_: Daily goal, quota

**Streak**:
The number of consecutive Study Days on which a Learner has done at least one Review or Lesson.
_Avoid_: Combo, chain

## Content

**Grammar Point**:
A single grammatical pattern or construction, such as 〜ている, taught by one original Torii lesson.
_Avoid_: Grammar rule, grammar item

**Example Sentence**:
A real Japanese sentence with its English translation, used to show a word or Grammar Point in context. Sentences checked by native speakers are preferred.
_Avoid_: Sample, sentence card

**Draft**:
The status of a Grammar Point lesson that has not yet been checked by a qualified reviewer. Learners see it as a badge.
_Avoid_: Beta, unverified, WIP

**Problem Report**:
A Learner's note that something in a lesson or Card is wrong or confusing.
_Avoid_: Feedback, bug report, ticket

## Presentation

**Home**:
The Learner's dashboard, showing Reviews due, Streak, progress per JLPT Level and their Starting Point. It is not a Section.
_Avoid_: Dashboard (as the domain term), landing page

**Theme**:
The visual identity of Home or a Section, styled like a Japanese travel poster: a Latin title with a kanji title (e.g. KANA かな), an optional vertical Japanese tagline, an image of a real Japanese sight (a photo or an illustration), and one accent colour. The full poster appears on Home and the Section landing pages. Study screens keep only the accent, so they stay calm.
_Avoid_: Skin, style
