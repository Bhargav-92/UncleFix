import { RouterProvider } from "@tanstack/react-router"
import { router } from "./routes/app"
import { WorkspaceContext } from "./features/workspace/context"
import { useWorkspace } from "./features/workspace"
export function App() {
  const api = useWorkspace()
  return (
    <WorkspaceContext.Provider value={api}>
      <RouterProvider router={router} />
    </WorkspaceContext.Provider>
  )
}
