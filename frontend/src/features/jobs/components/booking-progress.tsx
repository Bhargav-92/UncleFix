import type { Job } from "../types"
import { progressSteps } from "../utils/progress"
export function BookingProgress({ job }: { job: Job }) {
  const current = progressSteps.findIndex(([stage]) => stage === job.stage)
  return (
    <section className="repair-progress">
      <h3>Booking progress</h3>
      <ol>
        {progressSteps.map(([stage, label], i) => (
          <li
            key={stage}
            aria-current={i === current ? "step" : undefined}
            data-reached={i <= current}
          >
            <span aria-hidden="true">{i < current ? "✓" : i + 1}</span>
            {label}
            {i === current && <small>Current</small>}
          </li>
        ))}
      </ol>
    </section>
  )
}
