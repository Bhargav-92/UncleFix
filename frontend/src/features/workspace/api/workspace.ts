import type { Account } from "@/features/auth/types"
import type { Job } from "@/features/jobs/types"
import { demoRequest } from "./demo-workspace"
const endpoint = import.meta.env.VITE_WORKSPACE_API?.trim() || "/api/workspace"
export interface Workspace {
  account?: Account
  city?: string
  jobs?: Job[]
  demo?: boolean
}
export type Action =
  | "login"
  | "register"
  | "logout"
  | "newjob"
  | "cityform"
  | "choose"
  | "quote"
  | "pay"
  | "claim"
  | "finish"
  | "confirm"
  | "review"
export type Fields = Record<string, FormDataEntryValue | number>
export async function workspaceRequest(
  action?: Action,
  fields: Fields = {}
): Promise<Workspace> {
  const demo = demoRequest(action, fields)
  if (demo) return demo
  const response = await fetch(
    endpoint,
    action
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...fields, action }),
        }
      : { cache: "no-store" }
  )
  if (!response.headers.get("content-type")?.includes("application/json")) {
    // A standalone Vite host serves its HTML fallback for an unconfigured API.
    if (!action && !import.meta.env.VITE_WORKSPACE_API && response.ok &&
        response.headers.get("content-type")?.includes("text/html")) return {}
    throw new Error("The workspace API is unavailable. Please try again.")
  }
  const result = await response.json()
  if (response.status === 401 && action !== "login" && action !== "register") return {}
  if (!response.ok) throw new Error(result.error || "Please try again.")
  return result
}
