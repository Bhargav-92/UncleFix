# UncleFix frontend

Run `corepack pnpm dev` in this directory. `corepack pnpm build` checks TypeScript and produces the client bundle in `dist/`.

TanStack Router provides the overview at `/`, customer workspace at `/client`, worker desk at `/worker`, and operations dashboard at `/admin`. Configure the static host to serve `index.html` for frontend routes.

By default these workspaces display sample jobs. Navigation, filters, details and forms run entirely in the browser. Submitting a sample form explains that saving requires a connected backend.

To connect the existing frontend API client, set `VITE_WORKSPACE_API` to a same-origin endpoint and restart Vite or rebuild. The client reads a session and its jobs with GET and submits actions as JSON with POST. The response types and action names are in `src/features/workspace/api/workspace.ts`. The backend must authenticate sessions, enforce roles and scope each job list. Admin accounts use the separate sign-in page at `/admin/login`.

Shared navigation is in `src/config`, routes in `src/routes`, and role-specific UI in `src/features`. Job and earnings utilities are shared across dashboards.
