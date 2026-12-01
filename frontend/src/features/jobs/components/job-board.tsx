import type { WorkspaceActions } from "@/features/workspace"
import { Icon, Tile } from "@/components/service-icon"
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
  if (!account) return null
  const worker = account.role === "worker",
    available = balance(jobs, account.id)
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
      <div className="joblist">
        {jobs.length ? (
          jobs.map((j) => (
            <button className="row" key={j.id} onClick={() => open(j.id)}>
              <Tile name={j.cat} />
              <span>
                <strong>{j.title}</strong>
                <span className="meta">
                  {j.city} / {j.offers.length} applicant
                  {j.offers.length !== 1 ? "s" : ""}
                </span>
              </span>
              <span className="badge">{j.stage}</span>
              <Icon name="next" />
            </button>
          ))
        ) : (
          <p className="empty">No jobs here yet.</p>
        )}
      </div>
    </section>
  )
}
