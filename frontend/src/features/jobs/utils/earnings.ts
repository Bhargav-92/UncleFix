import type { Job } from "../types"
export const money = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 })
export const selected = (j: Job) => j.offers.find((o) => o.worker === j.chosen)
export const fee = (price: number) => Math.round(price * 10) / 100
export const earnings = (price: number) =>
  Math.round((price - fee(price)) * 100) / 100
export function balance(jobs: Job[], id: number) {
  return jobs
    .filter((j) => j.chosen === id && j.stage === "Paid" && !j.claimed)
    .reduce((n, j) => n + earnings(selected(j)?.price ?? 0), 0)
}
