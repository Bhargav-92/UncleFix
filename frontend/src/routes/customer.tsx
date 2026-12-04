import { Desk } from "./pages"
import { createRoute } from "@tanstack/react-router"
import { workspace } from "./base"

export const customerRoute = createRoute({
  getParentRoute: () => workspace,
  path: "/client",
  component: () => <Desk role="customer" />,
})
