import type { WorkspaceActions } from "@/features/workspace"
import { Link } from "@tanstack/react-router"
import { entries } from "@/config/navigation"
import type { Account } from "../types"
import { useState } from "react"
import { demoAccountFor, demoAccounts } from "../demo-accounts"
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
  const [email, setEmail] = useState("")
  const marketplaceLogin = !signup && role !== "admin"
  const demo = marketplaceLogin && !!demoAccountFor(email)
  const title = signup
    ? "Create a " + role + " account"
    : role === "admin"
      ? "Admin sign-in"
      : "Sign in"
  return (
    <section className="entry">
      <div className="entry-form">
        <h1>{title}</h1>
        <p>
          {marketplaceLogin
            ? "Sign in to your UncleFix workspace."
            : worker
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
          <fieldset disabled={api.busy}>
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
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                maxLength={254}
                autoComplete="username"
                required
              />
            </label>
            {!demo && (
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
            )}
            {marketplaceLogin && (
              <small>
                Try {demoAccounts.worker.email} or {demoAccounts.customer.email}{" "}
                for a password-free demo.
              </small>
            )}
            {signup && <small>Use at least 12 characters.</small>}
            <button className="primary">
              {signup ? "Create account" : "Sign in"}
            </button>
          </fieldset>
        </form>
        {role !== "admin" && (
          <p>
            <Link
              search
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
