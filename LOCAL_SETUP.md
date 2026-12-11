# Local setup

Use Node.js 24 and a Supabase project. MongoDB is no longer required.

```powershell
npm.cmd run setup
Copy-Item functional-batch-web/.env.example functional-batch-web/.env
```

Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in `functional-batch-web/.env`. Only use a publishable (or legacy anon) key. Apply the SQL files in `supabase/migrations` in filename order if this is a new project. Both migrations are already applied on the connected production project.

```powershell
npm.cmd run build
npm.cmd start
```

Open http://127.0.0.1:5000. The shared testing workspace opens directly without a login. Keep the terminal open while using the app. The Windows launcher installs dependencies, builds, and starts the app as well.

For source changes, rebuild and reload. `npm --prefix functional-batch-web run dev` also watches the server. Tests run with `npm.cmd test`; browser tests with `npm.cmd --prefix functional-batch-web run test:e2e` after installing Chromium as documented in DEPLOY.md.
