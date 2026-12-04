import { Link, createRootRoute, createRoute } from "@tanstack/react-router"
import { WorkspaceLayout } from "./pages"

export const root = createRootRoute({
  notFoundComponent: () => (
    <p>
      Page unavailable. <Link to="/">Go to overview</Link>
    </p>
  ),
})

export const workspace = createRoute({
  getParentRoute: () => root,
  id: "workspace",
  component: WorkspaceLayout,
})
