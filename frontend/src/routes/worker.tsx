import { Desk } from "./pages"
import { createRoute } from "@tanstack/react-router"
import { workspace } from "./base"

export const workerRoute = createRoute({
  getParentRoute: () => workspace,
  path: "/worker",
  component: () => <Desk role="worker" />,
})
