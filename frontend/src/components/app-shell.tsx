import type { ReactNode } from "react"
import type { Account } from "@/features/auth/types"
import { Icon } from "./service-icon"
export function AppShell({
  account,
  city,
  route,
  logout,
  changeCity,
  children,
}: {
  account?: Account
  city?: string
  route: string
  logout: () => void
  changeCity: () => void
  children: ReactNode
}) {
  const worker = account?.role === "worker"
  const link = (hash: string, text: string) => (
    <a href={"#" + hash} aria-current={route === hash ? "page" : undefined}>
      {text}
    </a>
  )
  return (
    <>
      <header>
        <div className="bar">
          <a href="#overview" className="brand" aria-label="UncleFix home">
            <span className="brandmark">
              <Icon name="tool" />
            </span>
            UncleFix<span className="branddot">.</span>
          </a>
          <nav aria-label="Main navigation">
            {!worker && link("overview", "Overview")}
            {account ? (
              <>
                {worker
                  ? link("worker", "Worker desk")
                  : link("jobs", "My jobs")}
                <a
                  href="#logout"
                  onClick={(e) => {
                    e.preventDefault()
                    logout()
                  }}
                >
                  Log out
                </a>
              </>
            ) : (
              link("login", "Customer sign-in")
            )}
          </nav>
          {account && (
            <button className="city" onClick={changeCity}>
              <Icon name="pin" />
              {city}
              <Icon name="down" />
            </button>
          )}
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <strong>UncleFix.</strong>
        {!account && link("worker-login", "Worker sign-in")}
        <span>Local home services · Demo payments</span>
      </footer>
    </>
  )
}
