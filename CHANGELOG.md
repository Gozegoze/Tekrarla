# Changelog

How the project evolved, most recent first. Dates are when each step was built.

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
