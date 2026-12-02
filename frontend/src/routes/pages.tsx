import { Link, Navigate, Outlet, useNavigate } from "@tanstack/react-router"
import { useSession } from "@/features/workspace/context"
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
            <Link to="/" activeOptions={{ exact: true, includeHash: true }}>Home</Link>
            <Link to="/" hash="about" activeOptions={{ exact: true, includeHash: true }}>About</Link>
            <Link to="/" hash="services" activeOptions={{ exact: true, includeHash: true }}>Services</Link>
            {role ? (
              <>
                <Link to={dashboards[role]}>{role === "worker" ? "My work" : role === "customer" ? "My repairs" : "My workspace"}</Link>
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
              <>
                <Link to="/login">Sign in</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="site-footer">
  <div><strong>UncleFix.</strong><p>Local home repairs, from the first quote to the finished job.</p></div>
  <nav aria-label="Repair resources"><h2>Repair resources</h2><Link to="/" hash="about">About UncleFix</Link><Link to="/" hash="services">Service directory</Link><Link to="/" hash="customers">How bookings work</Link><Link to="/" hash="repair-guide">Before you book</Link></nav>
  <nav aria-label="For tradespeople"><h2>For tradespeople</h2><Link to="/" hash="workers">How to find work</Link><Link to="/worker/login">Worker sign-in</Link></nav>
</footer>
    </>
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
  if (api.state.account)
    return <Navigate to={dashboards[api.state.account.role]} />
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
  if (!account) return <Navigate to={entries[role]} replace />
  if (account.role !== role)
    return <Navigate to={dashboards[account.role]} replace />
  return role === "admin" ? (
    <AdminDashboard jobs={api.state.jobs ?? []} directory={directory} />
  ) : (
    <Dashboard key={role} api={api} />
  )
}
