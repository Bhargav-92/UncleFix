import { useEffect, useState } from "react"
import { useWorkspace } from "@/features/workspace"
import { LoginForm } from "@/features/auth"
import { JobForm, JobBoard, JobDetail, balance, money } from "@/features/jobs"
import { Overview } from "./overview"
import { Dialog } from "@/components/dialog"
import { AppShell } from "@/components/app-shell"
type Panel =
  | { kind: "city" | "withdraw" }
  | { kind: "new"; category: string }
  | { kind: "job"; id: string }
const hash = () => location.hash.slice(1) || "overview"
export default function App() {
  const api = useWorkspace(),
    { account, jobs = [] } = api.state
  const [path, setPath] = useState(hash),
    [panel, setPanel] = useState<Panel | null>(null)
  const worker = account?.role === "worker"
  const route = worker
    ? "worker"
    : account
      ? path === "overview"
        ? "overview"
        : "jobs"
      : path === "worker"
        ? "worker-login"
        : ["overview", "worker-login", "signup", "worker-signup"].includes(path)
          ? path
          : "login"
  useEffect(() => {
    function navigate() {
      setPath(hash())
      const category =
        hash() === "jobs" ? sessionStorage.getItem("pendingCategory") : null
      if (category !== null) sessionStorage.removeItem("pendingCategory")
      setPanel(category === null ? null : { kind: "new", category })
    }
    window.addEventListener("hashchange", navigate)
    return () => window.removeEventListener("hashchange", navigate)
  }, [])
  useEffect(() => {
    document.title =
      ({
        "worker-login": "Worker sign-in",
        login: "Customer sign-in",
        signup: "Create a customer account",
        "worker-signup": "Create a worker account",
        jobs: "My jobs",
        worker: "Worker desk",
      }[route] ?? "Local home services") + " | UncleFix"
  }, [route])
  function post(category: string) {
    if (account) setPanel({ kind: "new", category })
    else {
      sessionStorage.setItem("pendingCategory", category)
      location.hash = "login"
    }
  }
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
    <AppShell
      account={account}
      city={api.state.city}
      route={route}
      changeCity={() => setPanel({ kind: "city" })}
      logout={async () => {
        if (await api.run("logout")) {
          close()
          sessionStorage.removeItem("pendingCategory")
          location.hash = worker ? "worker-login" : "login"
        }
      }}
    >
      {!panel && error}
      {route === "overview" && <Overview post={post} />}
      {!account && route !== "overview" && (
        <LoginForm
          key={route}
          api={api}
          route={route}
          done={(isWorker) => {
            if (isWorker) sessionStorage.removeItem("pendingCategory")
            location.hash = isWorker ? "worker" : "jobs"
          }}
        />
      )}
      {account && (
        <JobBoard
          api={api}
          open={(id) => setPanel({ kind: "job", id })}
          withdraw={() => setPanel({ kind: "withdraw" })}
          post={route === "jobs" ? () => post("") : undefined}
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
                location.hash = "jobs"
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
                Transfer {money(balance(jobs, account.id))} to {account.name}’s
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
    </AppShell>
  )
}
