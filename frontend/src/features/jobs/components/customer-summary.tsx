import type { Job } from "../types"
import { money } from "../utils/earnings"
import { amountForStage, customerAction } from "../utils/progress"

export function CustomerSummary({
  jobs,
  open,
}: {
  jobs: Job[]
  open: (id: string) => void
}) {
  const attention = jobs.filter((job) => customerAction(job))
  return (
    <section className="customer-summary" aria-label="Repair overview">
      <dl className="metrics">
        <div>
          <dt>Repairs in progress</dt>
          <dd>
            {
              jobs.filter((j) =>
                ["Open", "Selected", "Booked"].includes(j.stage)
              ).length
            }
          </dd>
        </div>
        <div>
          <dt>Quotes to compare</dt>
          <dd>
            {jobs
              .filter((j) => j.stage === "Open")
              .reduce((n, j) => n + j.offers.length, 0)}
          </dd>
        </div>
        <div>
          <dt>Awaiting payment</dt>
          <dd>{money(amountForStage(jobs, "Completed"))}</dd>
        </div>
        <div>
          <dt>Total paid</dt>
          <dd>{money(amountForStage(jobs, "Paid"))}</dd>
        </div>
      </dl>
      {attention.length > 0 && (
        <section className="attention">
          <h2>Needs your attention</h2>
          <ul>
            {attention.map((job) => (
              <li key={job.id}>
                <div>
                  <strong>{job.title}</strong>
                  <small>
                    {job.stage === "Open"
                      ? job.offers.length + " quotes received"
                      : job.stage === "Paid"
                        ? "Work paid for"
                        : "Work marked complete"}
                  </small>
                </div>
                <button className="secondary" onClick={() => open(job.id)}>
                  {customerAction(job)}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  )
}
