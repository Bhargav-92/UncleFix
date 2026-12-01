import { BookingProgress } from "./booking-progress"
import type { Job } from "../types"
import { selected, money, earnings, fee } from "../utils/earnings"
import type { WorkspaceActions } from "@/features/workspace"
import type { Action } from "@/features/workspace/api/workspace"
export function JobDetail({ job, api }: { job: Job; api: WorkspaceActions }) {
  const { stage, id, offers } = job,
    account = api.state.account!,
    worker = account.role === "worker",
    offer = selected(job),
    own = offers.find((o) => o.worker === account.id)
  const act = (action: Action, label: string, value = 0) => (
    <button
      className="primary action"
      disabled={api.busy}
      onClick={() => api.run(action, { id, value })}
    >
      {label}
    </button>
  )
  return (
    <>
      <p className="meta">
        {job.cat} / {job.city} / {stage}
      </p>
      <p className="repair-description">{job.desc}</p>
      {!worker && (
        <>
          <p className="meta">Request {job.id}</p>
          <BookingProgress job={job} />
        </>
      )}
      {stage === "Open" &&
        (worker ? (
          own ? (
            <p>
              Your quote is {money(own.price)}. Awaiting customer selection.
            </p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                void api.run("quote", {
                  id,
                  ...Object.fromEntries(new FormData(e.currentTarget)),
                })
              }}
            >
              <label>
                Your quote (₹)
                <input
                  name="price"
                  type="number"
                  min="1"
                  max="10000000"
                  step=".01"
                  required
                />
              </label>
              <button className="primary" disabled={api.busy}>
                Apply for job
              </button>
            </form>
          )
        ) : (
          <>
            <h3>Worker quotes ({offers.length})</h3>
            {offers.length > 1 && (
              <p className="meta">
                Lowest price first. Compare each quote before choosing your
                worker.
              </p>
            )}
            {offers.length === 0 && <p>Workers in {job.city} can now apply.</p>}
            {[...offers]
              .sort((a, b) => a.price - b.price)
              .map((o) => (
                <div key={o.worker} className="panel">
                  <div className="flex">
                    <h3>{o.name}</h3>
                    <strong>{money(o.price)}</strong>
                  </div>
                  {act("choose", "Approve worker", o.worker)}
                </div>
              ))}
          </>
        ))}
      {stage !== "Open" && offer && (
        <>
          <div className="panel flex">
            <h3>{offer.name}</h3>
            <strong>{money(offer.price)}</strong>
          </div>
          {stage === "Selected" &&
            (worker ? (
              act("confirm", "Confirm booking")
            ) : (
              <p>Waiting for worker confirmation.</p>
            ))}
          {stage === "Booked" &&
            (worker ? (
              act("finish", "Mark work complete")
            ) : (
              <p>Your worker has confirmed the booking.</p>
            ))}
          {stage === "Completed" &&
            (worker ? (
              <p>Awaiting customer payment.</p>
            ) : (
              act("pay", "Pay " + money(offer.price) + " (demo)")
            ))}
          {stage === "Paid" && (
            <>
              <div className="panel">
                <h3>Payment receipt</h3>
                <p>
                  Customer paid {money(offer.price)}
                  <br />
                  Platform fee (10%) {money(fee(offer.price))}
                  <br />
                  Worker earnings {money(earnings(offer.price))}
                </p>
              </div>
              {job.review ? (
                <p>
                  Your job rating: {job.review.stars}/5 — {job.review.text}
                </p>
              ) : (
                !worker && (
                  <form
                    className="panel"
                    onSubmit={(e) => {
                      e.preventDefault()
                      void api.run("review", {
                        id,
                        ...Object.fromEntries(new FormData(e.currentTarget)),
                      })
                    }}
                  >
                    <label>
                      Rate the work
                      <select name="stars">
                        {[5, 4, 3, 2, 1].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Your review
                      <textarea name="text" required maxLength={500} />
                    </label>
                    <button className="primary" disabled={api.busy}>
                      Save review
                    </button>
                  </form>
                )
              )}
            </>
          )}
        </>
      )}
    </>
  )
}
