import { useState } from "react"
import { services } from "@/constants/services"
import type { WorkspaceActions } from "@/features/workspace"
export function JobForm({
  api,
  category,
  done,
}: {
  api: WorkspaceActions
  category: string
  done: () => void
}) {
  const [area, setArea] = useState("")
  const [timing, setTiming] = useState("")
  const visitNotes = [
    area.trim() && "Repair location: " + area.trim(),
    timing && "Preferred visit: " + timing,
  ]
    .filter(Boolean)
    .join("\n")
  const [description, setDescription] = useState("")
  const details = [description.trim(), visitNotes].filter(Boolean).join("\n\n")
  const tooLong = details.length > 1200
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault()
        if (
          !tooLong &&
          description.trim() &&
          (await api.run("newjob", {
            ...Object.fromEntries(new FormData(e.currentTarget)),
            desc: details,
          }))
        )
          done()
      }}
    >
      <label>
        What needs fixing?
        <input
          name="title"
          maxLength={90}
          placeholder="e.g. Leaking kitchen tap"
          required
        />
      </label>
      <label>
        Category
        <select name="cat" defaultValue={category || services[0]}>
          {services.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        City
        <input
          name="city"
          maxLength={60}
          defaultValue={api.state.city}
          required
        />
      </label>
      <label>
        Describe the problem
        <textarea
          name="desc"
          rows={3}
          maxLength={1200}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What happens, and when did you first notice it?"
        />
      </label>
      <details className="visit-details">
        <summary>Visit preferences (optional)</summary>
        <label>
          Where in the home?
          <input
            value={area}
            onChange={(e) => setArea(e.target.value)}
            maxLength={80}
            placeholder="For example, upstairs bathroom"
          />
        </label>
        <label>
          Preferred time
          <select value={timing} onChange={(e) => setTiming(e.target.value)}>
            <option value="">No preference</option>
            {["Morning", "Afternoon", "Evening"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <small>
          The worker can see these preferences when quoting. Confirm the
          appointment after booking.
        </small>
      </details>
      {tooLong && (
        <p role="alert">
          Shorten the description or visit notes by {details.length - 1200}{" "}
          characters.
        </p>
      )}
      <button
        className="primary"
        disabled={api.busy || tooLong || !description.trim()}
      >
        Post job
      </button>
    </form>
  )
}
