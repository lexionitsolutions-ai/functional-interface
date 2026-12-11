# Local setup

Install Node.js 24. Copy functional-batch-web/backend/.env.example to functional-batch-web/backend/.env and set the existing Supabase URL and publishable key.

Run npm install from functional-batch-web, then npm start. Open http://127.0.0.1:5000. The Windows launcher starts the same server. MongoDB is not required.

Run npm test from functional-batch-web for backend compatibility checks.

For the complete test suite, run `npm ci` and `npx playwright install chromium` from the repository root, then `npm test`. Browser screenshots are saved under the ignored artifacts directory.
