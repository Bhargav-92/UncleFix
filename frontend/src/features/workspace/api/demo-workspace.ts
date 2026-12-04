import { demoAccountFor, demoAccounts } from "@/features/auth/demo-accounts"
import { services } from "@/constants/services"
import type { Job } from "@/features/jobs/types"
import { sampleJobs } from "../preview"
import type { Action, Fields, Workspace } from "./workspace"

const sessionKey = "unclefix.demo.email"
const dataKey = "unclefix.demo.marketplace.v1"
type Role = keyof typeof demoAccounts
interface Marketplace {
  cities: Record<Role, string>
  jobs: Job[]
}

function readMarketplace(): Marketplace {
  const saved = sessionStorage.getItem(dataKey)
  return saved
    ? JSON.parse(saved)
    : {
        cities: { customer: "Mumbai", worker: "Mumbai" },
        jobs: structuredClone(sampleJobs),
      }
}

function textField(value: unknown, limit: number) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > limit)
    throw new Error("Check the form fields and try again.")
  return value.trim()
}

function update(data: Marketplace, role: Role, action: Action, fields: Fields) {
  const account = demoAccounts[role]
  const city = data.cities[role]
  const worker = role === "worker"
  if (action === "cityform") {
    data.cities[role] = textField(fields.city, 60)
    return
  }
  if (!worker && action === "newjob" && services.includes(String(fields.cat))) {
    const job: Job = {
      id: crypto.randomUUID(),
      city: textField(fields.city, 60),
      title: textField(fields.title, 90),
      desc: textField(fields.desc, 1200),
      cat: String(fields.cat),
      stage: "Open",
      offers: [],
      chosen: null,
      claimed: null,
    }
    data.jobs.unshift(job)
    data.cities.customer = job.city
    return
  }
  if (worker && action === "claim") {
    for (const job of data.jobs) {
      if (job.chosen === account.id && job.stage === "Paid" && !job.claimed)
        job.claimed = new Date().toISOString()
    }
    return
  }
  const job = data.jobs.find((job) => job.id === fields.id)
  if (!job) throw new Error("Job unavailable.")
  const assigned = worker && job.chosen === account.id
  if (
    worker &&
    action === "quote" &&
    job.stage === "Open" &&
    job.city.toLowerCase() === city.toLowerCase()
  ) {
    const price = Number(fields.price)
    if (
      !Number.isFinite(price) ||
      price < 1 ||
      price > 10000000 ||
      job.offers.some((o) => o.worker === account.id)
    )
      throw new Error("Check your quote.")
    job.offers.push({
      worker: account.id,
      name: account.name,
      price: Math.round(price * 100) / 100,
    })
  } else if (
    !worker &&
    action === "choose" &&
    job.stage === "Open" &&
    job.offers.some((o) => o.worker === Number(fields.value))
  ) {
    job.chosen = Number(fields.value)
    job.stage = "Selected"
  } else if (assigned && action === "confirm" && job.stage === "Selected") {
    job.stage = "Booked"
  } else if (assigned && action === "finish" && job.stage === "Booked") {
    job.stage = "Completed"
  } else if (!worker && action === "pay" && job.stage === "Completed") {
    job.stage = "Paid"
  } else if (
    !worker &&
    action === "review" &&
    job.stage === "Paid" &&
    !job.review &&
    [1, 2, 3, 4, 5].includes(Number(fields.stars))
  ) {
    job.review = {
      stars: Number(fields.stars),
      text: textField(fields.text, 500),
    }
  } else {
    throw new Error(
      "This action is unavailable for this account or job status."
    )
  }
}

// An undefined result delegates to the configured API. Demo actions stay in this tab.
export function demoRequest(
  action: Action | undefined,
  fields: Fields
): Workspace | undefined {
  const account = demoAccountFor(
    action === "login" ? fields.email : sessionStorage.getItem(sessionKey)
  )
  if (action === "register" && demoAccountFor(fields.email))
    throw new Error("This is a demo account. Use Sign in to open it.")
  if (!account || action === "register") return undefined
  if (action === "login" && fields.role === "admin")
    throw new Error("Use the marketplace sign-in for a demo account.")
  if (action === "logout") {
    sessionStorage.removeItem(sessionKey)
    return {}
  }
  const data = readMarketplace()
  if (action && action !== "login") {
    update(data, account.role, action, fields)
    sessionStorage.setItem(dataKey, JSON.stringify(data))
  }
  if (action === "login") sessionStorage.setItem(sessionKey, account.email)
  const city = data.cities[account.role]
  const jobs =
    account.role === "customer"
      ? data.jobs
      : data.jobs
          .filter(
            (job) =>
              job.chosen === account.id ||
              (job.stage === "Open" &&
                job.city.toLowerCase() === city.toLowerCase())
          )
          .map((job) => ({
            ...job,
            offers: job.offers.filter((offer) => offer.worker === account.id),
          }))
  return { account, city, jobs, demo: true }
}
