# Deployment

The interface is based on August commit 159efcd, with a grouped library, a visible batch selection panel, caption suppression, and playback reliability fixes. The backend uses the existing Supabase fb_batches table through compatible /api/batches endpoints. Existing Supabase batches remain available, and RLS continues to restrict requests to the shared public testing workspace. No MongoDB connection is used.

Vercel project: functional-interface. Root directory: functional-batch-web. Framework: Other. Install: npm install. No build command or output-directory override is required; the August interface is served directly. Node: 24.x.

Environment variables: SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY. Use the public/publishable key, never a secret or service-role key. Existing policies and schema are preserved in supabase/migrations; no database changes are required for this release.

The backend maps Supabase id and music_key fields to the August interface's _id and musicKey fields. Editing a batch preserves its other Supabase metadata. New batches use zero rest to match the August player. Custom variations retain the August interface's browser-local storage behavior.

Health: /api/health. Batch CRUD: /api/batches and /api/batches/:id.

Zenith embeds `/?view=member` for its Functional Batch tab. This view shows saved batches, ordered variation details, and playback only. Programming screens/actions are hidden and guarded; the regular interface keeps all creation/editing controls. The shared testing API's existing access model is unchanged. Frame messages contain only readiness/playback state; the Zenith parent validates the exact origin and source window before expanding the player. Quit and Escape return to the batch, and page teardown stops playback. Members use the same saved data and playback implementation as the programming interface.

The built-in library contains 32 clips from LBp7ez0VzaI: 6 Warm-up, 15 Functional Training, and 11 Core & Abs Training. Warm-up Toe Touch is distinct from the core Toe Touch clip. Custom variations appear under My Variations. Existing batch names and clip settings remain editable even when they use previous exercise labels.

Variation name and target announcements play at 1.4× on browser speech and Android recorded voice. Count 1 starts immediately after that announcement; there is no extra Get Ready/3-2-1/Go sequence. Each rep then retains the prescribed duration, including the final rep, so total exercise work remains reps × seconds per rep. The stalled-speech fallback is bounded to 2.5–6 seconds according to announcement length. Active browser utterances are retained until completion to avoid losing Safari completion callbacks. Android uses the bundled MP3 voice because Android WebView lacks browser speech synthesis. Missing or failed browser speech also falls back to recordings. Unknown custom names use “Next variation” while showing the name on screen. User-gesture startup unlocks the voice audio element. Pausing, skipping, closing, and backgrounding cancel both speech and queued audio. Tests exercise immediate starts, full final-rep duration, announcement speed, Android without SpeechSynthesis, stale callbacks, and failures. Real MP3 playback was verified in an embedded Android-UA browser with SpeechSynthesis removed; physical phone confirmation remains necessary.

Colors match Zenith's #07110e background, #10201b surfaces, warm-white text, and #d9b93f/#e5c553 gold accents. Stylesheet layout and dimension declarations are unchanged.

From the repository root, run `npm ci`, then `npx playwright install chromium`. Install the application with `npm ci` inside functional-batch-web. Run `npm test` from the root for backend compatibility tests and browser regressions. The browser suite stubs API, YouTube, speech and media to exercise timing, failures, captions, editing, and four viewport sizes; it does not guarantee third-party video availability. Workout timing continues if video or speech fails, and backgrounding the page pauses the session. Captions are cleared on player ready/module/state changes. Text burned into source video cannot be removed by the player.
