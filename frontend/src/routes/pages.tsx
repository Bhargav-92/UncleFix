import { Link, Navigate, Outlet, useNavigate } from "@tanstack/react-router"
import { useSession } from "@/features/workspace/context"
import { dashboards, entries, hosted } from "@/config/navigation"
import type { Account } from "@/features/auth/types"
import { LoginForm } from "@/features/auth"
import { Overview } from "./overview"
import { Dashboard } from "./dashboard"
import { AdminDashboard } from "@/features/admin/components/admin-dashboard"
import { Icon } from "@/components/service-icon"
type Role = Account["role"]
function Brand() {
  return <Link to="/" reloadDocument={hosted} className="brand" aria-label="UncleFix home">
    <span className="brandmark"><Icon name="tool" /></span>
    UncleFix<span className="branddot">.</span>
  </Link>
}
export function Layout({children}: {children: React.ReactNode}) {
  const role = useSession().state.account?.role
  return (
    <>
      <header>
        <div className="bar">
          <Brand />
          <nav aria-label="Main navigation">
            <Link to="/" activeOptions={{ exact: true, includeHash: true }}>Home</Link>
            <Link to="/" hash="about" activeOptions={{ exact: true, includeHash: true }}>About</Link>
            <Link to="/" hash="services" activeOptions={{ exact: true, includeHash: true }}>Services</Link>
            {role ? (
                <Link to={dashboards[role]}>{role === "worker" ? "My work" : role === "customer" ? "My repairs" : "My workspace"}</Link>
            ) : (
              <>
                <Link to="/login">Sign in</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main>
        {children}
      </main>
      <footer className="site-footer">
  <div><strong>UncleFix.</strong><p>Local home repairs, from the first quote to the finished job.</p></div>
  <nav aria-label="Repair resources">
    <h2>Repair resources</h2>
    <Link to="/" hash="about" activeOptions={{ includeHash: true }}>About UncleFix</Link>
    <Link to="/" hash="services" activeOptions={{ includeHash: true }}>Service directory</Link>
    <Link to="/" hash="customers" activeOptions={{ includeHash: true }}>How bookings work</Link>
    <Link to="/" hash="repair-guide" activeOptions={{ includeHash: true }}>Before you book</Link>
  </nav>
  <nav aria-label="For tradespeople">
    <h2>For tradespeople</h2>
    <Link to="/" hash="workers" activeOptions={{ includeHash: true }}>How to find work</Link>
    <Link to="/worker/login">Worker sign-in</Link>
  </nav>
</footer>
    </>
  )
}
export function WorkspaceLayout() {
  const {state, run, busy} = useSession()
  const navigate = useNavigate()
  const account = state.account
  return (
    <div className={account ? "workspace" : undefined}>
      <header><div className={account ? "workspace-bar" : "bar"}>
        <Brand />
        {account && <>
          <span className="workspace-name">{account.role === "worker" ? "Worker workspace" : "Client workspace"}</span>
          <div className="workspace-account">
            <span>{account.name}</span>
            <button className="secondary" disabled={busy} onClick={async () => {
              if (await run("logout")) void navigate({to: "/", replace: true, reloadDocument: hosted})
            }}>Sign out</button>
          </div>
        </>}
      </div></header>
      <main className="workspace-main"><Outlet /></main>
    </div>
  )
}
export function Home() {
  const navigate = useNavigate()
  const role = useSession().state.account?.role
  return (
    <Overview
      guest={!role}
      worker={role === "worker"}
      post={
        role && role !== "customer"
          ? undefined
          : (category) => {
              sessionStorage.setItem("pendingCategory", category)
              void navigate({ to: role === "customer" ? "/client" : "/login" })
            }
      }
    />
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
  if (api.state.account) {
    // The hosted entry resolves real sessions and worker applications on the server.
    if (hosted && !api.state.demo)
      return <Navigate to="/login" search reloadDocument replace />
    return <Navigate to={dashboards[api.state.account.role]} search={api.state.account.role === "customer" ? true : {}} replace />
  }
  return (
    <>
      {api.error && <p role="alert">{api.error}</p>}
      <LoginForm role={role} signup={signup} api={api} />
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
  const api = useSession()
  const account = api.state.account
  if (!account && api.busy) return <p role="status">Checking sign-in...</p>
  if (!account) return <Navigate to={entries[role]} search replace />
  if (account.role !== role)
    return <Navigate to={dashboards[account.role]} replace />
  return role === "admin" ? (
    <AdminDashboard jobs={api.state.jobs ?? []} directory={directory} />
  ) : (
    <Dashboard key={role} api={api} />
  )
}
