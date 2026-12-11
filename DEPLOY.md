# Deployment

The interface, player, and announcements are restored from August commit 159efcd. The backend uses the existing Supabase fb_batches table through compatible /api/batches endpoints. Existing Supabase batches remain available, and RLS continues to restrict requests to the shared public testing workspace. No MongoDB connection is used.

Vercel project: functional-interface. Root directory: functional-batch-web. Framework: Other. Install: npm install. No build command or output-directory override is required; the August interface is served directly. Node: 24.x.

Environment variables: SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY. Use the public/publishable key, never a secret or service-role key. Existing policies and schema are preserved in supabase/migrations; no database changes are required for this release.

The backend maps Supabase id and music_key fields to the August interface's _id and musicKey fields. Editing a batch preserves its other Supabase metadata. New batches use zero rest to match the August player. Custom variations retain the August interface's browser-local storage behavior.

Health: /api/health. Batch CRUD: /api/batches and /api/batches/:id.
