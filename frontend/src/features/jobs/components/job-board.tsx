import { useState } from "react"
import type { WorkspaceActions } from "@/features/workspace"
import { Icon, Tile } from "@/components/service-icon"
import { workerNextStep } from "../utils/progress"
import { balance, money } from "../utils/earnings"
export function JobBoard({
  api,
  post,
  open,
  withdraw,
}: {
  api: WorkspaceActions
  post?: () => void
  open: (id: string) => void
  withdraw: () => void
}) {
  const { account, city, jobs = [] } = api.state
  const [view, setView] = useState("All jobs")
  const [search, setSearch] = useState("")
  if (!account) return null
  const worker = account.role === "worker",
    available = balance(jobs, account.id)
  const visible = jobs.filter((job) => {
    if (
      !worker &&
      ![job.title, job.id, job.cat, job.city]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    )
      return false
    if (view === "Available")
      return (
        job.stage === "Open" && !job.offers.some((o) => o.worker === account.id)
      )
    if (view === "My bookings") return job.chosen === account.id
    if (view === "Active") return job.stage !== "Paid"
    if (view === "Paid") return job.stage === "Paid"
    return true
  })
  const filters = worker
    ? ["All jobs", "Available", "My bookings"]
    : ["All jobs", "Active", "Paid"]
  return (
    <section className="board">
      <div className="sectionhead">
        <div>
          <h2>{worker ? "Worker desk" : "My jobs"}</h2>
          <p>
            {worker
              ? "Browse jobs in " + city + " and manage your earnings."
              : "Follow applications and manage your repairs."}
          </p>
        </div>
        {post && (
          <button className="secondary" onClick={post}>
            Post a job
          </button>
        )}
      </div>
      {worker && (
        <div className="wallet flex">
          <div>
            Demo earnings available
            <br />
            <strong>{money(available)}</strong>
          </div>
          <button
            className="secondary"
            disabled={available <= 0}
            onClick={withdraw}
          >
            Withdraw demo funds
          </button>
        </div>
      )}
      {!worker && (
        <label className="repair-search">
          Find a repair
          <input
            type="search"
            placeholder="Search by repair, category, city or reference"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      )}
      <div className="job-filters" role="group" aria-label="Filter jobs">
        {filters.map((label) => (
          <button
            key={label}
            aria-pressed={view === label}
            onClick={() => setView(label)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="joblist">
        {visible.length ? (
          visible.map((j) => (
            <button className="row" key={j.id} onClick={() => open(j.id)}>
              <Tile name={j.cat} />
              <span>
                <strong>{j.title}</strong>
                <span className="meta">
                  {j.city} /{" "}
                  {worker
                    ? workerNextStep(j, account.id)
                    : j.cat + " / " + j.id}
                </span>
              </span>
              <span className="badge">{j.stage}</span>
              <Icon name="next" />
            </button>
          ))
        ) : (
          <p className="empty">No jobs in this view.</p>
        )}
      </div>
    </section>
  )
}
