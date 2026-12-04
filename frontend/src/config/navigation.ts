import type { Account } from "@/features/auth/types"
export const hosted = import.meta.env.MODE === "hosted"
export const dashboards = {
  customer: "/client",
  worker: "/worker",
  admin: "/admin",
} as const satisfies Record<Account["role"], string>
export const entries = {
  customer: "/login",
  worker: "/login",
  admin: "/admin/login",
} as const
