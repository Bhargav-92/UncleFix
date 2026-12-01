import { createContext, useContext } from "react"
import type { WorkspaceActions } from "./hooks/useWorkspace"
export const WorkspaceContext = createContext<WorkspaceActions | null>(null)
export function useSession() {
  const api = useContext(WorkspaceContext)
  if (!api) throw new Error("Workspace provider missing")
  return api
}
