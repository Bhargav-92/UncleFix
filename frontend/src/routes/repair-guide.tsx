import { useEffect, useRef } from "react"
import { Link } from "@tanstack/react-router"
import { Icon } from "@/components/service-icon"
import cabinetPhoto from "@/assets/cabinet-repair.webp"
import carpenterPhoto from "@/assets/workshop-carpenter.webp"
import { observeGuide } from "./guide-scroll.js"
import "./repair-guide.css"

const trades = [
  {
    category: "Plumbing",
    title: "Plumbing",
    body: "A dripping tap, a slow drain or a new bathroom fitting.",
  },
  {
    category: "Electrical",
    title: "Electrical",
    body: "A flickering light or a fan that won’t start.",
  },
  {
    category: "Carpentry",
    title: "Carpentry",
    body: "A door that sticks or a loose cupboard hinge.",
  },
  {
    category: "Cleaning",
    title: "Cleaning",
    body: "A deep clean for the rooms that need it.",
  },
  {
    category: "Other",
    title: "Other repairs",
    body: "Something else? Describe it in your own words.",
  },
]

export type GuideActions = {
  guest: boolean
  worker: boolean
  post?: (category: string) => void
}

export function RepairGuide({ guest, worker, post }: GuideActions) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (root.current) return observeGuide(root.current)
  }, [])

  return (
    <div className="neighbour-guide" ref={root}>
      <section id="about" className="ng-about">
        <div className="ng-inner ng-about-grid">
          <div className="ng-intro">
            <p className="ng-label">About UncleFix</p>
            <h2 data-entry="">
              A little help,
              <br />
              <em>close to home.</em>
            </h2>
            <p className="ng-lede">
              Tell someone nearby about the job you’ve been putting off. Or, if
              you’re the one with the tools, find neighbours who could use your
              skills.
            </p>
            <div className="ng-actions">
              <Link className="ng-button" to="/" hash="services">
                I need a repair
              </Link>
              <Link className="ng-link" to="/" hash="workers">
                I want local work
              </Link>
            </div>
          </div>
          <div className="ng-print" data-entry="photo">
            <div className="ng-photo">
              <img
                src={cabinetPhoto}
                width="1296"
                height="864"
                loading="lazy"
                decoding="async"
                alt="A carpenter tightening the hinge on a kitchen cupboard"
              />
            </div>
          </div>
        </div>
      </section>
      <section id="services" className="ng-services">
        <div className="ng-inner">
          <p className="ng-label">Home services</p>
          <div className="ng-section-head">
            <h2 data-entry="">
              What needs <em>fixing?</em>
            </h2>
            <p>Choose the trade that best fits your job.</p>
          </div>
          <ul className="ng-trades">
            {trades.map(({ category, title, body }) => (
              <li
                key={category}
                className={`ng-trade ng-trade-${category.toLowerCase()}`}
                data-entry="card"
              >
                <span className="ng-glyph">
                  <Icon name={category} />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
                {post && (
                  <button
                    className="ng-card-action"
                    onClick={() => post(category)}
                    aria-label={`Request ${title.toLowerCase()}`}
                  >
                    Request service
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section id="customers" className="ng-how">
        <div className="ng-inner">
          <p className="ng-label">How booking works</p>
          <div className="ng-section-head">
            <h2 data-entry="">
              From a drip
              <br />
              to <em>a fix.</em>
            </h2>
            {post && (
              <button className="ng-button" onClick={() => post("")}>
                Post a repair
              </button>
            )}
          </div>
          <ol className="ng-steps">
            <li data-entry="card">
              <span className="ng-step-number" aria-hidden="true">
                01
              </span>
              <h3>Describe the job</h3>
              <p>
                Say what’s wrong and where. “The kitchen tap keeps dripping” is
                enough to get started.
              </p>
            </li>
            <li data-entry="card">
              <span className="ng-step-number" aria-hidden="true">
                02
              </span>
              <h3>Compare quotes</h3>
              <p>
                Local tradespeople can send a price. Check what each quote
                covers and choose who you’d like to book.
              </p>
            </li>
            <li data-entry="card">
              <span className="ng-step-number" aria-hidden="true">
                03
              </span>
              <h3>Follow the booking</h3>
              <p>
                See when your worker confirms the visit and when they mark the
                work complete.
              </p>
            </li>
          </ol>
        </div>
      </section>
      <section id="workers" className="ng-workers">
        <div className="ng-worker-image ng-photo">
          <img
            src={carpenterPhoto}
            width="1296"
            height="864"
            loading="lazy"
            decoding="async"
            alt="A carpenter holding a red cordless drill at his workbench"
          />
        </div>
        <div className="ng-worker-copy">
          <p className="ng-label">For tradespeople</p>
          <h2 data-entry="">
            Good with
            <br />
            <em>your hands?</em>
          </h2>
          <p className="ng-lede">
            Put those skills to work in your city. With a worker account, you
            can browse local repair requests, name your price and choose which
            jobs to quote on.
          </p>
          {guest ? (
            <div className="ng-actions">
              <Link to="/worker/signup" className="ng-button">
                Join as a worker
              </Link>
              <Link to="/worker/login" className="ng-link">
                Worker sign-in
              </Link>
            </div>
          ) : (
            worker && (
              <Link to="/worker" className="ng-button">
                Open my work
              </Link>
            )
          )}
        </div>
      </section>
      <section id="repair-guide" className="ng-faq">
        <div className="ng-inner ng-faq-grid">
          <div>
            <p className="ng-label">Before you book</p>
            <h2 data-entry="">
              Good to <em>know.</em>
            </h2>
          </div>
          <div className="ng-questions">
            <details open>
              <summary>What if I don’t know which trade I need?</summary>
              <p>
                Choose Other repairs. Name the item and describe what you see or
                hear. The workers reading your request can decide if it fits
                their skills.
              </p>
            </details>
            <details>
              <summary>Do I need to buy parts before the visit?</summary>
              <p>
                Ask your worker first. Agree on who will supply the parts and
                whether their cost is included in the quote.
              </p>
            </details>
            <details>
              <summary>How should I get ready for the visit?</summary>
              <p>
                Clear space around the repair. For a sink, empty the cupboard
                underneath. For a door, leave enough room for it to open fully.
              </p>
            </details>
            <details>
              <summary>How do I start finding work?</summary>
              <p>
                Head to the{" "}
                <Link to="/" hash="workers">
                  tradespeople section
                </Link>{" "}
                to get started. Once you have worker access, you can browse
                requests in your city and quote on the jobs you want.
              </p>
            </details>
          </div>
        </div>
      </section>
    </div>
  )
}
