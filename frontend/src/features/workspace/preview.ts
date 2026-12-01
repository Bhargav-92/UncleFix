import type { Job } from "@/features/jobs/types"
import type { Account } from "@/features/auth/types"
import type { Workspace } from "./api/workspace"
const plumber = { worker: 12, name: "Ravi Patel", price: 650 }
const jobs: Job[] = [
  {
    id: "UF-104",
    city: "Mumbai",
    title: "Leaking kitchen tap",
    cat: "Plumbing",
    desc: "Water drips under the sink when the tap is open.",
    stage: "Open",
    chosen: null,
    offers: [
      { worker: 15, name: "Shreya Kulkarni", price: 720 },
      { worker: 16, name: "Kabir Shah", price: 580 },
    ],
    claimed: null,
  },
  {
    id: "UF-103",
    city: "Mumbai",
    title: "Replace bathroom mixer",
    cat: "Plumbing",
    desc: "Replace the old wall-mounted mixer with the new fitting.",
    stage: "Booked",
    chosen: 12,
    offers: [plumber],
    claimed: null,
  },
  {
    id: "UF-102",
    city: "Mumbai",
    title: "Repair balcony drain",
    cat: "Plumbing",
    desc: "Clear the blockage and reseal the drain.",
    stage: "Paid",
    chosen: 12,
    offers: [plumber],
    claimed: null,
  },
  {
    id: "UF-101",
    city: "Pune",
    title: "Ceiling fan installation",
    cat: "Electrical",
    desc: "Install a ceiling fan in the bedroom.",
    stage: "Selected",
    chosen: 14,
    offers: [{ worker: 14, name: "Meera Shah", price: 800 }],
    claimed: null,
  },
]
export function previewWorkspace(role: Account["role"]): Workspace {
  const account = {
    id: role === "worker" ? 12 : 1,
    name: role === "worker" ? "Ravi Patel" : "Asha Shah",
    role,
  }
  const visible =
    role === "admin"
      ? jobs
      : role === "customer"
        ? jobs.slice(0, 3)
        : jobs.filter(
            (j) =>
              j.city === "Mumbai" &&
              (j.stage === "Open" || j.chosen === account.id)
          )
  return {
    account,
    city: "Mumbai",
    jobs:
      role === "worker"
        ? visible.map((job) => ({
            ...job,
            offers: job.offers.filter((o) => o.worker === account.id),
          }))
        : visible,
  }
}
