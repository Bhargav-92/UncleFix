import { useState, useEffect } from "react"
import { services } from "@/constants/services"
import { CustomerSummary } from "@/features/jobs/components/customer-summary"
import { Dialog } from "@/components/dialog"
import type { WorkspaceActions } from "@/features/workspace"
import { JobForm, JobBoard, JobDetail, balance, money } from "@/features/jobs"
type Panel =
  | { kind: "city" | "withdraw" }
  | { kind: "new"; category: string }
  | { kind: "job"; id: string }
export function Dashboard({ api }: { api: WorkspaceActions }) {
  const { account, jobs = [] } = api.state,
    worker = account?.role === "worker"
  const [panel, setPanel] = useState<Panel | null>(() => {
    const repair = new URLSearchParams(location.search).get("repair")
    const category = repair === "" || (repair && services.includes(repair))
      ? repair : sessionStorage.getItem("pendingCategory")
    return !worker && category !== null ? { kind: "new", category } : null
  })
  useEffect(() => {
    sessionStorage.removeItem("pendingCategory")
    const url = new URL(location.href)
    if (url.searchParams.has("repair")) {
      url.searchParams.delete("repair")
      history.replaceState(history.state, "", url)
    }
  }, [])
  const active =
    panel?.kind === "job" ? jobs.find((j) => j.id === panel.id) : undefined
  const close = () => setPanel(null)
  const error = api.error && (
    <p role="alert">
      {api.error}{" "}
      <button
        className="secondary"
        disabled={api.busy}
        onClick={() => api.run()}
      >
        Refresh
      </button>
    </p>
  )
  return (
    <section className="desk">
      <div className="sectionhead">
        <div>
          <h1>{worker ? "My work" : "My repairs"}</h1>
          <p className="desk-intro">
            {worker
              ? "Find local work and manage your bookings."
              : "Track your home repairs from request to completion."}
          </p>
        </div>
        <button
          className="secondary"
          onClick={() => setPanel({ kind: "city" })}
        >
          {api.state.city} � Change city
        </button>
      </div>
      {!panel && error}
      {!worker && (
        <CustomerSummary
          jobs={jobs}
          open={(id) => setPanel({ kind: "job", id })}
        />
      )}
      {account && (
        <JobBoard
          api={api}
          open={(id) => setPanel({ kind: "job", id })}
          withdraw={() => setPanel({ kind: "withdraw" })}
          post={
            !worker ? () => setPanel({ kind: "new", category: "" }) : undefined
          }
        />
      )}
      {panel && account && (
        <Dialog
          close={close}
          title={
            active?.title ??
            (panel.kind === "new"
              ? "Post a job"
              : panel.kind === "city"
                ? "Choose your city"
                : "Withdraw earnings")
          }
        >
          {error}
          {active && <JobDetail job={active} api={api} />}
          {panel.kind === "new" && (
            <JobForm
              api={api}
              category={panel.category}
              done={() => {
                close()
              }}
            />
          )}
          {panel.kind === "city" && (
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                if (
                  await api.run(
                    "cityform",
                    Object.fromEntries(new FormData(e.currentTarget))
                  )
                )
                  close()
              }}
            >
              <label>
                City
                <input
                  name="city"
                  maxLength={60}
                  defaultValue={api.state.city}
                  required
                />
              </label>
              <button className="primary" disabled={api.busy}>
                Update city
              </button>
            </form>
          )}
          {panel.kind === "withdraw" && (
            <>
              <p>
                Transfer {money(balance(jobs, account.id))} to {account.name}�s
                demo bank account.
              </p>
              <button
                className="primary"
                disabled={api.busy}
                onClick={async () => {
                  if (await api.run("claim")) close()
                }}
              >
                Confirm demo withdrawal
              </button>
            </>
          )}
        </Dialog>
      )}
    </section>
  )
}
