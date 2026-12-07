# Tekrarla !

**A talking picture book that teaches Turkish to a toddler, with the voices of her own family.**

*Tekrarla* means "repeat!" in Turkish. The app was built for a 2-year-old growing up in France, whose family speaks Turkish. She taps a picture, hears the word, and repeats it. The voice she hears is not a robot: it is her grandmother, her aunt or her cousin, recorded from their own phones, wherever they live.

![Animal cards](docs/app-cards.jpg)

> This is a personal project in active development. The code is published as a showcase. All family names in this repository are replaced with pseudonyms, and no recordings, photos or credentials are included.

## The problem

Children of bilingual families often understand the heritage language but stop speaking it. What helps most at this age is hearing short, everyday words and sentences, often, from people they love. Speech synthesis in Turkish sounds flat, and the grandparents live far away.

## What it does

**For the child (2 years old)**
- Big illustrated cards in 9 categories (family, animals, food, body, home, colours and numbers, little words, short sentences), about 170 cards.
- Tap anywhere on a card to hear it. Animals say their name then their sound ("Kedi. Miyav miyav!").
- A random mode with one giant card at a time, and a child lock that hides every control.
- **Cümle oyunu**, a sentence game for Turkish case endings: the sentence stays the same and only the noun changes, with the ending highlighted in colour (`Bu elma`**`yı`**` istiyorum`, `Kedi`**`ye`**` bak`, `Kedi yatak`**`ta`**). Seven frames cover the accusative, dative, locative, ablative, instrumental and possessive.
- **Family cards**: real photos of relatives, each playing that person's own voice ("Merhaba Ayla, ben Ayşe abla!").

**For the family (the contributors)**
- A recording page entirely in Turkish, designed for relatives who are not comfortable with technology: one card at a time, one giant red button, automatic playback, then "Güzel ✓ Kaydet" or "Tekrar".
- No account. Access is a secret link shared on WhatsApp.
- Several contributors, each with their own progress. Each person can listen to, redo or delete only their own recordings.
- A 50-second video tutorial in Turkish for the oldest relatives.

**For the parent: a code-protected "Espace parent" with tabs**
- Dashboard: cards with a real voice, contributors active this week, new words not recorded yet, last activity.
- Voices: progress per person, which voice plays ("one person" or "everyone, in turn"), and "add a sound for someone" to import a WhatsApp voice note for a relative who cannot use the recording page (trimmed, split into words if needed, converted for every phone).
- Words: add words without touching code, one by one or as a list; illustrations are generated in the same style.
- Family: photo cards of relatives.
- Invite: the recording link and a prepared WhatsApp message in Turkish, for everyone or per person.
- Activity: who opened the link, from which kind of phone, and whether each upload succeeded.

![Recording flow](docs/recorder-flow.jpg)

**The other way round: "Répète !"**
- A relative who records Turkish for the child can, with one button, create the same app for their own child, who learns French instead. Same cards and illustrations; the French word is shown with its article ("le chat", "la pomme"), French animal sounds, a French voice, a recording page in French for French-speaking relatives, and the interface in Turkish for the parent.
- A French grammar game, **Jeu des petits mots**, replaces the Turkish case endings: the sentence stays the same and only the small word in front of the noun changes (`Je veux `**`la`**` pomme`, `On va `**`au`**` parc`, `Le chat est `**`dans le`**` lit`, `C'est `**`ma`**` balle !`).
- Each family is a separate space: its own code, contributors, recordings, photos, added words and activity. No family can see another family's data.

## Product decisions

| Decision | Why |
|---|---|
| Real family voices first, speech synthesis only as a fallback | Familiar voices keep a toddler's attention, and the pronunciation is right. |
| The recording page is Turkish only, with one action per screen | The contributors are grandparents and aunts who do not read French. |
| No login, a secret link instead | Asking a grandmother to create an account would end the project. |
| Endings come from data, never from code | Turkish vowel harmony and consonant softening (kitap, kitabı) have exceptions; a native speaker validates every form. |
| Photos and names are private by design | Family cards are only served to devices that hold the family token. |
| Content grows without code | The parent adds words from the app; the contributors are told what is new. |
| One app, several families, two directions | Family members help each other: the Turkish side records for the child in France, the French side records back for the children in Turkey. Data is scoped per family on the server, never in the browser. |

## Architecture

- **Front end**: React, TanStack Start (file routes and server functions), Tailwind CSS, shadcn/ui, Vite. Mobile first, works from 360 px.
- **Multi-family**: every table carries a `family_id`; one server helper adds it to every query, and a test fails the build if a server file queries family data without it. The first family kept its addresses, links and data through an additive, two-phase migration (counts and checksums compared before and after).
- **Back end**: Supabase (Postgres and private storage buckets) through server functions only. Browsers have no direct database access: every table is closed by row level security and all reads and writes go through the server, which checks the secret code.
- **Audio**: recorded with `MediaRecorder`, converted to mono WAV in the browser so it plays on every phone (iPhones cannot play Ogg/Opus), served by a dedicated route that supports range requests for iOS.
- **Reliability**: each take is first stored on the phone (IndexedDB), and only leaves the queue when the server confirms it. Every send has a time limit and a fallback transport.
- **Tests**: Vitest, 93 tests on the pure rules (speech settings, which voice plays, card ordering, endings, upload rules, privacy of family cards, parent space navigation, audio import, French and Turkish punctuation, cross-family isolation).

```
src/
  data/words.ts          all built-in cards and the sentence game frames
  lib/                   pure rules (cards, speech, recordings, family) + *.server.ts / *.functions.ts
  hooks/                 browser APIs (speech synthesis, recorder, audio playback)
  components/tekrarla/   the child's picture book
  components/recorder/   recording page and parent screens
  components/parent/     parent space (tabs, dashboard)
  routes/                /, /enregistrer (recording), /voix/* (parent space tabs), audio and image routes
drizzle/migrations/      database schema history
```

## A real incident, and what changed

On the first day, a relative recorded for about fifteen minutes. Her screen said "Kaydedildi!" (saved) after every word, and none of it reached the server.

- **What happened**: the app showed "saved" as soon as the take was stored on the phone, not when the server had it. One upload from her phone never got an answer, and with no time limit it blocked every take behind it. When she closed the page, the queue was gone.
- **What changed**: green ticks only after the server confirms; a visible counter of takes still waiting, with a "send now" button; a time limit and a second transport for every send; nothing removed from the phone without confirmation; an explicit "Güzel ✓ Kaydet" button; and a server-side log of upload errors and visits, so problems can be diagnosed without the phone in hand.
- **Lesson**: test the riskiest path (a different phone, a different network, a non-technical user) with one person and two words before inviting everyone.

## How it was built

This project is built with AI tools, with a clear split of roles:
- **Claude** as product partner: framing the learning approach, writing the content (vocabulary, case-ending frames, Turkish interface copy), specifying each feature, reviewing the generated code and the database security, diagnosing the incident, producing the tutorial video.
- **Lovable** as the builder: generating and testing the application from those specifications.
- **The parent** as product owner: priorities, tests on real devices, and the relationship with the contributors.

## Roadmap

- "Your voice was played 23 times this week" for each contributor
- A comprehension game ("Kedi nerede?") with 2 or 3 pictures
- Nursery rhymes and lullabies recorded by the family
- A first-words journal for the parent
- Offline mode for travel

## Run it locally

```bash
bun install
cp .env.example .env   # fill in your own Supabase project
bun run dev
bun run test
```

The database schema is in `drizzle/migrations`. Set `RECORDING_CODE` on the server to enable the recording link; without it, recording is closed.

See [CHANGELOG.md](CHANGELOG.md) for how the project evolved.
