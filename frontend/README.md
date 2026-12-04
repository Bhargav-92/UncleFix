# UncleFix frontend

Run `corepack pnpm dev` in this directory. `corepack pnpm build` checks TypeScript and produces the client bundle in `dist/`.

TanStack Router provides the overview at `/`, customer workspace at `/client`, worker desk at `/worker`, and operations dashboard at `/admin`. Configure the static host to serve `index.html` for frontend routes.

Visitors can read about services on the overview. Posting a job and opening a workspace require a signed-in account. The frontend uses the same-origin `/api/workspace` endpoint by default. Set `VITE_WORKSPACE_API` at build time to override it. The client reads a session and its jobs with GET and submits actions as JSON with POST. The response types and action names are in `src/features/workspace/api/workspace.ts`. The backend must authenticate sessions, enforce roles and scope each job list. Admin accounts use the separate sign-in page at `/admin/login`.

Shared navigation is in `src/config`, routes in `src/routes`, and role-specific UI in `src/features`. Job and earnings utilities are shared across dashboards.

At `/login`, enter `worker@example.com` to open `/worker` or `customer@example.com` to open `/client`. These two demo accounts use email only. Their session and sample marketplace are stored in the current browser tab. Sign out and switch accounts in the same tab to try both sides of a repair.

The demo identities live in `src/features/auth` and the mock API in `src/features/workspace/api`. Run `pnpm build:hosted` from this directory to bundle the React entry and role routes for the existing hosted site.
