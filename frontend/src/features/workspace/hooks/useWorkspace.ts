import { useState, useEffect } from "react"
import {
  workspaceRequest,
  isPreview,
  type Workspace,
  type Action,
  type Fields,
} from "../api/workspace"
export function useWorkspace() {
  const [state, setState] = useState<Workspace>({})
  const [busy, setBusy] = useState(!isPreview)
  const [error, setError] = useState("")
  async function run(action?: Action, fields?: Fields) {
    setBusy(true)
    setError("")
    try {
      const next = await workspaceRequest(action, fields)
      setState(next)
      return next
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.")
      return null
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    if (isPreview) return
    let mounted = true
    workspaceRequest()
      .then((next) => {
        if (mounted) setState(next)
      })
      .catch((error: Error) => {
        if (mounted) setError(error.message)
      })
      .finally(() => {
        if (mounted) setBusy(false)
      })
    return () => {
      mounted = false
    }
  }, [])
  return { state, run, busy, error }
}
export type WorkspaceActions = ReturnType<typeof useWorkspace>
