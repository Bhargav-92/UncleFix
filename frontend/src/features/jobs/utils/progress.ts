import type { Job } from "../types"
import { money, selected } from "./earnings"

export const progressSteps = [
  ["Open", "Request posted"],
  ["Selected", "Worker selected"],
  ["Booked", "Booking confirmed"],
  ["Completed", "Work completed"],
  ["Paid", "Payment recorded"],
] as const

export function customerAction(job: Job) {
  if (job.stage === "Open" && job.offers.length) return "Compare quotes"
  if (job.stage === "Completed") return "Review payment"
  if (job.stage === "Paid" && !job.review) return "Rate the repair"
  return null
}

export function workerNextStep(job: Job, id: number) {
  if (job.stage === "Open") {
    const mine = job.offers.find((offer) => offer.worker === id)
    return mine ? "Quote sent · " + money(mine.price) : "Send a quote"
  }
  if (job.chosen !== id) return job.stage
  switch (job.stage) {
    case "Selected":
      return "Confirm the booking"
    case "Booked":
      return "Mark complete after the visit"
    case "Completed":
      return "Awaiting customer payment"
    case "Paid":
      return job.claimed ? "Withdrawal recorded" : "Earnings available"
  }
}

export function amountForStage(jobs: Job[], stage: Job["stage"]) {
  return jobs
    .filter((job) => job.stage === stage)
    .reduce((sum, job) => sum + (selected(job)?.price ?? 0), 0)
}
