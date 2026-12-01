import type { WorkspaceActions } from "@/features/workspace"
import { Link } from "@tanstack/react-router"
import { entries, dashboards } from "@/config/navigation"
import { isPreview } from "@/features/workspace/api/workspace"
import type { Account } from "../types"
export function LoginForm({
  role,
  signup,
  api,
}: {
  role: Account["role"]
  signup: boolean
  api: WorkspaceActions
}) {
  const worker = role === "worker"
  const title = signup
    ? "Create a " + role + " account"
    : (worker ? "Worker" : role === "admin" ? "Admin" : "Customer") + " sign-in"
  return (
    <section className="entry">
      <div className="entry-form">
        <h1>{title}</h1>
        <p>
          {worker
            ? "Quote on local jobs and manage your bookings."
            : role === "admin"
              ? "Monitor bookings and job activity."
              : "Post a repair and follow your bookings."}
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            const fields = Object.fromEntries(new FormData(e.currentTarget))
            await api.run(signup ? "register" : "login", {
              ...fields,
              role,
            })
          }}
        >
          <fieldset disabled={api.busy || isPreview}>
            {signup && (
              <label>
                Display name
                <input
                  name="name"
                  maxLength={70}
                  autoComplete="name"
                  required
                />
              </label>
            )}
            <label>
              Email address
              <input
                name="email"
                type="email"
                maxLength={254}
                autoComplete="username"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                name="password"
                autoComplete={signup ? "new-password" : "current-password"}
                minLength={signup ? 12 : 1}
                maxLength={256}
                required
              />
            </label>
            {signup && <small>Use at least 12 characters.</small>}
            <button className="primary">
              {signup ? "Create account" : "Sign in"}
            </button>
          </fieldset>
        </form>
        {isPreview && (
          <p>
            Email sign-in requires a connected backend.{" "}
            <Link to={dashboards[role]}>Open sample workspace</Link>
          </p>
        )}
        {role !== "admin" && (
          <p>
            <Link
              to={
                signup ? entries[role] : worker ? "/worker/signup" : "/signup"
              }
            >
              {signup
                ? "Already have an account? Sign in"
                : "Create a " + role + " account"}
            </Link>
          </p>
        )}
      </div>
      <div className="heroart" aria-hidden="true" />
    </section>
  )
}
