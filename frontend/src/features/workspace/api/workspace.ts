import type { Account } from "@/features/auth/types"
import type { Job } from "@/features/jobs/types"
const endpoint = import.meta.env.VITE_WORKSPACE_API?.trim()
export const isPreview = !endpoint
export interface Workspace {
  account?: Account
  city?: string
  jobs?: Job[]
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
  if (isPreview) throw new Error("Connect your backend to use account actions.")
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
  if (!response.headers.get("content-type")?.includes("application/json"))
    throw new Error("The workspace API is unavailable. Please try again.")
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || "Please try again.")
  return result
}
