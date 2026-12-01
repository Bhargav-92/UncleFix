import { useState } from "react"
import type { Job } from "@/features/jobs/types"
import { Dialog } from "@/components/dialog"
import { money, selected } from "@/features/jobs/utils/earnings"
const stages: Job["stage"][] = [
  "Open",
  "Selected",
  "Booked",
  "Completed",
  "Paid",
]
export function AdminDashboard({ jobs }: { jobs: Job[] }) {
  const [query, setQuery] = useState(""),
    [stage, setStage] = useState("All statuses"),
    [active, setActive] = useState<Job | null>(null)
  const visible = jobs.filter(
    (j) =>
      (stage === "All statuses" || j.stage === stage) &&
      [j.title, j.city, j.cat, j.id]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase())
  )
  return (
    <section className="desk">
      <h1>Admin dashboard</h1>
      <p className="desk-intro">
        Monitor repair requests and bookings across cities.
      </p>
      <dl className="metrics">
        {[
          ["Total jobs", jobs.length],
          [
            "Awaiting quotes",
            jobs.filter((j) => j.stage === "Open" && !j.offers.length).length,
          ],
          ["Booked", jobs.filter((j) => j.stage === "Booked").length],
          [
            "Awaiting payment",
            jobs.filter((j) => j.stage === "Completed").length,
          ],
        ].map(([name, count]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{count}</dd>
          </div>
        ))}
      </dl>
      <h2>Job directory</h2>
      <div className="filters">
        <label>
          Find a job
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Job, service or city"
          />
        </label>
        <label>
          Status
          <select value={stage} onChange={(e) => setStage(e.target.value)}>
            {["All statuses", ...stages].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="table-scroll">
        <table>
          <caption className="meta">{visible.length} matching jobs</caption>
          <thead>
            <tr>
              {["Job", "City", "Assigned worker", "Status"].map((t) => (
                <th key={t}>{t}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((j) => (
              <tr key={j.id}>
                <td>
                  <button className="text-button" onClick={() => setActive(j)}>
                    {j.title}
                  </button>
                  <small>{j.cat}</small>
                </td>
                <td>{j.city}</td>
                <td>{selected(j)?.name ?? "Unassigned"}</td>
                <td>
                  <span className="badge">{j.stage}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visible.length && (
          <p className="empty">No jobs match these filters.</p>
        )}
      </div>
      {active && (
        <Dialog close={() => setActive(null)} title={active.title}>
          <p className="meta">
            {active.id} / {active.city} / {active.stage}
          </p>
          <p>{active.desc}</p>
          <h3>Quotes</h3>
          {active.offers.map((o) => (
            <div className="panel flex" key={o.worker}>
              <span>{o.name}</span>
              <strong>{money(o.price)}</strong>
            </div>
          ))}
          {!active.offers.length && <p>No quotes yet.</p>}
        </Dialog>
      )}
    </section>
  )
}
