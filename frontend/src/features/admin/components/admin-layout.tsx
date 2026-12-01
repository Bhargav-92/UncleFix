import { Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router"
import {
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  Wrench,
} from "lucide-react"
import { useSession } from "@/features/workspace/context"
import { isPreview } from "@/features/workspace/api/workspace"
import "./admin.css"

export function AdminLayout() {
  const session = useSession(),
    navigate = useNavigate()
  const path = useLocation({ select: (location) => location.pathname })
  const account = session.state.account
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link to="/admin" className="admin-brand">
          <Wrench />
          UncleFix<span>Admin</span>
        </Link>
        {path !== "/admin/login" &&
          (isPreview || account?.role === "admin") && (
            <nav aria-label="Administration">
              <Link to="/admin" activeOptions={{ exact: true }}>
                <LayoutDashboard />
                Overview
              </Link>
              <Link to="/admin/jobs">
                <ClipboardList />
                Job directory
              </Link>
            </nav>
          )}
        <Link to="/" className="admin-exit">
          <ExternalLink />
          Visit marketplace
        </Link>
      </aside>
      <div className="admin-body">
        <header className="admin-top">
          <strong>Administration</strong>
          <div>
            {isPreview
              ? "Sample data"
              : account?.role === "admin"
                ? account.name
                : "Staff access"}
            {account?.role === "admin" && (
              <button
                onClick={async () => {
                  if (await session.run("logout"))
                    void navigate({ to: "/admin/login" })
                }}
              >
                Sign out
              </button>
            )}
          </div>
        </header>
        <main className="admin-main">
          {session.error && account?.role === "admin" && (
            <p role="alert">{session.error}</p>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  )
}
