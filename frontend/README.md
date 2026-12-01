# UncleFix frontend

Run with Node 24 and the workspace dependencies installed. From this directory, run `npm run dev` to start the React app and its local workspace API. `npm run build` type-checks and bundles the client. `npm run preview` serves the bundle with the same local API.

## Source layout

- `src/routes` composes the overview, sign-in flows and role-specific workspaces.
- `src/features/auth` owns customer and worker account forms.
- `src/features/jobs` owns repair requests, quotes, bookings, reviews and demo earnings.
- `src/features/workspace` owns the typed API client and workspace state.
- `src/components`, `src/constants` and `src/assets` hold shared UI, service categories and artwork.

The frontend calls the same-origin `/api/workspace` endpoint. For development and preview, Vite runs the handler from `../hosted-site/server.mjs` against local SQLite using the hosted migrations. Local accounts and jobs are saved under `node_modules/.cache/unclefix`. A static production deployment needs the workspace API on the same origin.
