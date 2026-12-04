import type { Account } from "./types"

export const demoAccounts = {
  customer: {
    id: 1,
    name: "Asha Shah",
    role: "customer",
    email: "customer@example.com",
  },
  worker: {
    id: 12,
    name: "Ravi Patel",
    role: "worker",
    email: "worker@example.com",
  },
} as const satisfies Record<string, Account & { email: string }>

export function demoAccountFor(email: unknown) {
  if (typeof email !== "string") return undefined
  const normalized = email.trim().toLowerCase()
  return Object.values(demoAccounts).find(
    (account) => account.email === normalized
  )
}
