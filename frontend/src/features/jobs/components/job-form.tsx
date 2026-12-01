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
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault()
        if (
          await api.run(
            "newjob",
            Object.fromEntries(new FormData(e.currentTarget))
          )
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
        <textarea name="desc" rows={3} maxLength={1200} required />
      </label>
      <button className="primary" disabled={api.busy}>
        Post job
      </button>
    </form>
  )
}
