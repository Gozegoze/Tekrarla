# Changelog

How the project evolved, most recent first. Dates are when each step was built.

## 2026-12-07: "Répète !", the same app in reverse
- Contributors can create the same app for their own child, who learns French: French words with their article, French animal sounds, French voice, a French recording page, a Turkish parent interface.
- "Jeu des petits mots": a French grammar game on articles and prepositions (le/la/l', au/à la, dans/sur, du/de la, mon/ma/mes), written and checked by hand like the Turkish one.
- Several families in one app, each fully isolated. Planned first without code, then built in two phases so the live app never broke; the first family's data and links were checked identical before and after.
- Punctuation rules per language (non-breaking space before ! ? in French, none in Turkish) and the Turkish possessive ending built from the child's name.
- "Add a sound for someone": the relative's own card is preselected and the save button says what is missing, after a real user could not find the next step.

## 2026-12-06: new visual identity
- Sky-blue identity inspired by gamified learning apps: big coloured category tiles, illustrations in cream circles, round mode buttons, a yellow outline on the card that is speaking.
- Parent link and language switch moved to a small top-right corner, away from the child. Child mode moved into the parent space.
- Interface labels follow the FR / TR switch; what the child learns (words, category names, the greeting) stays in Turkish.
- Designed first as a mockup with Claude, validated by the parent, then applied by Lovable in one pass.

## 2026-12-06: parent space
- The parent tools were hard to find (hidden at the bottom of one long page after typing the code). They now live in a dedicated "Espace parent": one code screen at the entrance, then tabs with their own address (dashboard, voices, words, family, invite, activity).
- Dashboard: cards with a real voice, contributors active this week, new words nobody has recorded yet, last activity.
- "Add a sound for someone": import a WhatsApp voice note (Opus/Ogg, m4a, mp3, wav or a video), trim it, optionally split it into several words, and save it under that relative's name. For family members who cannot use the recording page.

## 2026-12-06: content without code, family cards
- Parent can add words and phrases from the app, one by one or as a list; illustrations are generated in the same style, with the emoji as fallback.
- Contributors see the new words first ("yeni kelime var!") with a "Yeni" tag.
- Prepared WhatsApp messages in Turkish to invite the family, for everyone or per person.
- Activity log of visits and uploads (phone type, success or failure).
- Family cards: private photos of relatives, each playing that person's own voice; on the recording page, each person is first asked to record their own card.

## 2026-12-05: family voices
- Recording page for relatives, entirely in Turkish, with a secret link and no account.
- Several contributors, per-person progress, "everyone in turn" playback.
- Contributors can listen to, redo or delete only their own recordings.
- Incident: a relative's recordings never reached the server. Fixed with server-confirmed saves, visible pending uploads, send time limits with a fallback transport, and server-side error logging.
- Sentence game "Cümle oyunu" for Turkish case endings, 7 frames.
- New family words (grandmother, aunt, uncle, cousin).
- Video tutorial in Turkish for the oldest contributors.

## 2026-12-05: first version
- Picture book with about 160 illustrated cards in 8 categories, speech synthesis in Turkish, slow mode, "say it twice", random mode, child lock.
- Started as a single HTML page, then rebuilt as a full application.
