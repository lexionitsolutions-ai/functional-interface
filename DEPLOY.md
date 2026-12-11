# Deployment

The frontend is bundled with esbuild. Supabase provides Postgres persistence, database validation, and row-level authorization. The current testing version opens without authentication. Vercel serves static files and two small configuration/health functions. Workout timing, speech, and local music run in the browser, so a class does not keep a server function running.

## Vercel

Existing project: `functional-interface`. Production domain: https://functional-interface-ten.vercel.app

Deployed on 10 December 2026. The current version opens a shared testing workspace with no sign-in, registration, password recovery, or sign-out forms. Anyone with the link can create, edit, and delete shared testing batches and variations and see shared session history. Ten database/timing/server tests and three browser tests passed. The 12 original templates and one previous live batch remain available through **Load starter batches**; five malformed legacy video IDs were corrected.

The initial release was deployed through the Vercel CLI. Source changes are tracked in Git on the `lexion/main` branch.

The 11 December UI update restores navy panels, gold actions, and bottom navigation. Landscape playback places the video on the left and controls on the right. Portrait playback uses a larger centered video crop with controls at the bottom and expandable audio/display settings. The production build, ten database/timing/server tests, and four browser tests passed before pushing.

- Root directory: `functional-batch-web`
- Install: `npm ci`
- Build: `npm run build`
- Output: `dist`
- Node: 24
- Runtime variables: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`
- Health: `/api/health` reports runtime configuration, not live database availability. The UI reports database sync errors separately.

Use a Supabase **publishable** key; never use a secret or service-role key. The configuration endpoint rejects privileged keys. The URL and public key are intentionally visible to browsers. Access control lives in Postgres RLS.

The existing connected Supabase project is `lroqwihqwazhdnksgqvy`. The migration in `supabase/migrations` creates only `fb_batches`, `fb_variations`, `fb_sessions`, their policies, indexes, and validation functions. It does not change existing app tables. The public testing migration permits the `anon` role to access only rows with `owner_id IS NULL` in these three app tables. Existing coach-owned rows retain their private policies and are not published. RLS remains enabled. The client ignores previously stored login sessions and uses the public testing workspace consistently on every device.

## Temporary public testing mode

The app currently uses the Supabase publishable key directly without creating a Supabase Auth user. Anonymous sign-ins do not need to be enabled. The shared testing migration grants scoped CRUD access to `anon` only for this app's public rows; other apps and private coach records remain unchanged.

When sign-in is reinstated, remove the `fb_*_public_*` policies and revoke this migration's `anon` table/function grants, then decide which coach or team should own the shared testing data. Do not disable RLS or expose other application tables. Preserve existing Supabase Auth settings and redirect URLs for other hosted apps.

## Data and rollout

Starter batches are preserved in `seed-batches.json`; testers can import them using **Load starter batches**. Imports skip existing batch names. Existing browser-only data can be imported with **Import old browser data** on the same browser and origin where it was saved. MongoDB data is not silently migrated or deleted. Export any additional MongoDB batches before retiring that database.

Open the production origin without an existing login. Create a variation, save/edit a batch, check that a second browser sees it, and run a full session on the device used for classes. YouTube availability and browser speech voices depend on the device and video embedding rights. If video/audio fails, counting continues. Backgrounding the app automatically pauses the session. Keep the app visible during class.

Database backups follow the Supabase project's configured plan. Before important programming changes, retain a database backup/export. For app rollback, promote a previous Vercel deployment; these additive Supabase tables can remain in place. Older MongoDB releases still require their old database environment variables.

## Verification

From `functional-batch-web`:

```sh
npm ci
npm run build
npm test
npx playwright install chromium
npm run test:e2e
npm audit --omit=dev
```

Database tests execute the checked-in migrations in a disposable PostgreSQL runtime and test cross-account reads, writes, ownership reassignment, private data protection, scoped public CRUD, and constraints. Browser tests stub Supabase responses and video failure to test editor/player behavior; they do not replace a live production persistence check. GitHub Actions runs the same build, database, timer, and browser tests.

The security advisor for the shared Supabase project may report pre-existing warnings from other applications. Address those with their owners; do not broadly revoke their function permissions as part of this app's release.

## Alternative host

The Express server serves only `dist`, with security headers and graceful shutdown. `render.yaml` can deploy the same build on Render using the same two Supabase variables. No MongoDB installation is required.
