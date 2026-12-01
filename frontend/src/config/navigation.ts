import type { Account } from "@/features/auth/types"
export const dashboards = {
  customer: "/client",
  worker: "/worker",
  admin: "/admin",
} as const satisfies Record<Account["role"], string>
export const entries = {
  customer: "/login",
  worker: "/worker/login",
  admin: "/admin/login",
} as const
