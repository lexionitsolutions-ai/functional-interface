# Zenith Functional Studio

Functional fitness batch planning and class playback, backed by Supabase.

- Shared testing workspace that opens without sign-in; anyone with the link can manage its batches and variations
- Create, edit, reorder, duplicate, and delete batches
- Reusable YouTube variations, clip previews, repetitions, pace, and rest timing
- Five music tracks, voice counting, pause/resume, skip, fullscreen, and screen wake lock where supported
- Completed session history, starter batch import, and migration from old browser storage
- Responsive editor and player; counting remains available if video or audio fails

See [local setup](LOCAL_SETUP.md) and [deployment](DEPLOY.md). The database migration lives in `supabase/migrations`. All dependencies are locked and the CI workflow checks database isolation, timer behavior, the production build, and browser flows.
