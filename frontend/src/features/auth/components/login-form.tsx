import type { WorkspaceActions } from "@/features/workspace"
export function LoginForm({
  route,
  api,
  done,
}: {
  route: string
  api: WorkspaceActions
  done: (worker: boolean) => void
}) {
  const worker = route.startsWith("worker"),
    signup = route.endsWith("signup"),
    role = worker ? "worker" : "customer"
  const title = signup
    ? "Create a " + role + " account"
    : (worker ? "Worker" : "Customer") + " sign-in"
  return (
    <section className="entry">
      <div className="entry-form">
        <h1>{title}</h1>
        <p>
          {worker
            ? "Quote on local jobs and manage your bookings."
            : "Post a repair and follow your bookings."}
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            const fields = Object.fromEntries(new FormData(e.currentTarget))
            const next = await api.run(signup ? "register" : "login", {
              ...fields,
              role,
            })
            if (next?.account) done(next.account.role === "worker")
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
        <p>
          <a
            href={
              "#" + (worker ? "worker-" : "") + (signup ? "login" : "signup")
            }
          >
            {signup
              ? "Already have an account? Sign in"
              : "Create a " + role + " account"}
          </a>
        </p>
      </div>
      <div className="heroart" aria-hidden="true" />
    </section>
  )
}
