import {
  Link,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router"
import { Layout, Home, Auth, Desk } from "./pages"
const legacy: Record<string, string> = {
  overview: "/",
  jobs: "/client",
  login: "/login",
  signup: "/signup",
  worker: "/worker",
  "worker-login": "/worker/login",
  "worker-signup": "/worker/signup",
}
const target = legacy[location.hash.slice(1)]
if (location.pathname === "/" && target) history.replaceState(null, "", target)
const root = createRootRoute({
  component: Layout,
  notFoundComponent: () => (
    <p>
      Page unavailable. <Link to="/">Go to overview</Link>
    </p>
  ),
})
function page<const Path extends string>(
  path: Path,
  component: () => React.ReactNode
) {
  return createRoute({ getParentRoute: () => root, path, component })
}
export const router = createRouter({
  routeTree: root.addChildren([
    page("/", Home),
    page("/client", () => <Desk role="customer" />),
    page("/worker", () => <Desk role="worker" />),
    page("/admin", () => <Desk role="admin" />),
    page("/login", () => <Auth role="customer" />),
    page("/signup", () => <Auth role="customer" signup />),
    page("/worker/login", () => <Auth role="worker" />),
    page("/worker/signup", () => <Auth role="worker" signup />),
    page("/admin/login", () => <Auth role="admin" />),
  ]),
})
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}
