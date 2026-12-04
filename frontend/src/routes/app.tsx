import { AdminLayout } from "@/features/admin/components/admin-layout"
import {
  createRoute,
  createRouter,
} from "@tanstack/react-router"
import { Layout, Home, Auth, Desk } from "./pages"
import { root, workspace } from "./base"
import { customerRoute } from "./customer"
import { workerRoute } from "./worker"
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
const admin = createRoute({
  getParentRoute: () => root,
  id: "staff",
  component: AdminLayout,
})
function page<const Path extends string>(
  path: Path,
  component: () => React.ReactNode
) {
  return createRoute({ getParentRoute: () => workspace, path, component })
}
function staffPage<const Path extends string>(
  path: Path,
  component: () => React.ReactNode
) {
  return createRoute({ getParentRoute: () => admin, path, component })
}
export const router = createRouter({
  routeTree: root.addChildren([
    createRoute({ getParentRoute: () => root, path: "/", component: () => <Layout><Home /></Layout> }),
    workspace.addChildren([
      customerRoute,
      workerRoute,
      page("/login", () => <Auth role="customer" />),
      page("/signup", () => <Auth role="customer" signup />),
      page("/worker/login", () => <Auth role="worker" />),
      page("/worker/signup", () => <Auth role="worker" signup />),
    ]),
    admin.addChildren([
      staffPage("/admin", () => <Desk role="admin" />),
      staffPage("/admin/jobs", () => <Desk role="admin" directory />),
      staffPage("/admin/login", () => <Auth role="admin" />),
    ]),
  ]),
})
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}
