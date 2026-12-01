import { Link, Navigate, Outlet, useNavigate } from "@tanstack/react-router"
import { useState } from "react"
import { useSession } from "@/features/workspace/context"
import { isPreview } from "@/features/workspace/api/workspace"
import { previewWorkspace } from "@/features/workspace/preview"
import { dashboards, entries } from "@/config/navigation"
import type { Account } from "@/features/auth/types"
import { LoginForm } from "@/features/auth"
import { Overview } from "./overview"
import { Dashboard } from "./dashboard"
import { AdminDashboard } from "@/features/admin/components/admin-dashboard"
import { Icon } from "@/components/service-icon"
type Role = Account["role"]
export function Layout() {
  const api = useSession(),
    role = api.state.account?.role,
    navigate = useNavigate()
  return (
    <>
      <header>
        <div className="bar">
          <Link to="/" className="brand">
            <span className="brandmark">
              <Icon name="tool" />
            </span>
            UncleFix<span className="branddot">.</span>
          </Link>
          <nav aria-label="Main navigation">
            <Link to="/">Overview</Link>
            {role ? (
              <>
                <Link to={dashboards[role]}>My workspace</Link>
                <button
                  className="text-button"
                  onClick={async () => {
                    if (await api.run("logout"))
                      void navigate({ to: entries[role] })
                  }}
                >
                  Log out
                </button>
              </>
            ) : (
              <Link to="/login">Customer sign-in</Link>
            )}
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer>
        <strong>UncleFix.</strong>
        <Link to="/worker/login">Worker sign-in</Link>
        <span>Local home services</span>
      </footer>
    </>
  )
}
function PreviewLinks() {
  return (
    <aside className="preview-links" aria-label="Sample workspaces">
      <strong>Explore sample workspaces</strong>
      <Link to="/client">Customer</Link>
      <Link to="/worker">Worker</Link>
    </aside>
  )
}
export function Home() {
  const navigate = useNavigate(),
    api = useSession()
  return (
    <>
      <Overview
        post={(category) => {
          sessionStorage.setItem("pendingCategory", category)
          void navigate({
            to:
              isPreview || api.state.account?.role === "customer"
                ? "/client"
                : "/login",
          })
        }}
      />
      {isPreview && <PreviewLinks />}
    </>
  )
}
export function Auth({
  role,
  signup = false,
}: {
  role: Role
  signup?: boolean
}) {
  const api = useSession()
  if (api.state.account)
    return <Navigate to={dashboards[api.state.account.role]} />
  return (
    <>
      {api.error && <p role="alert">{api.error}</p>}
      <LoginForm role={role} signup={signup} api={api} />
      {isPreview && role !== "admin" && <PreviewLinks />}
    </>
  )
}
export function Desk({
  role,
  directory = false,
}: {
  role: Role
  directory?: boolean
}) {
  const session = useSession(),
    [message, setMessage] = useState("")
  if (!isPreview) {
    if (session.busy && !session.state.account)
      return <p role="status">Loading workspace…</p>
    if (session.error && !session.state.account)
      return (
        <p role="alert">
          {session.error} <button onClick={() => session.run()}>Retry</button>
        </p>
      )
    if (!session.state.account) return <Navigate to={entries[role]} />
    if (session.state.account.role !== role)
      return <Navigate to={dashboards[session.state.account.role]} />
  }
  const api = isPreview
    ? {
        ...session,
        state: previewWorkspace(role),
        error: message,
        run: async () => {
          setMessage(
            "Sample workspace. Changes can be saved once the backend is connected."
          )
          return null
        },
      }
    : session
  return (
    <>
      {isPreview && role !== "admin" && (
        <div className="preview-bar">
          <span>Sample data</span>
          <Link to="/">All workspaces</Link>
        </div>
      )}
      {role === "admin" ? (
        <AdminDashboard jobs={api.state.jobs ?? []} directory={directory} />
      ) : (
        <Dashboard key={role} api={api} />
      )}
    </>
  )
}
