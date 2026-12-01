import { DatabaseSync } from "node:sqlite"
import { mkdirSync, readFileSync, readdirSync } from "node:fs"
import { api } from "../../hosted-site/server.mjs"

// Use the production handler and migrations against a local SQLite database.
export function workspaceDev() {
  let connection
  function database() {
    if (connection) return connection
    const dir = new URL("../node_modules/.cache/unclefix/", import.meta.url)
    mkdirSync(dir, { recursive: true })
    const sql = new DatabaseSync(new URL("workspace.sqlite", dir))
    sql.exec(
      "CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY)"
    )
    const migrations = new URL("../../hosted-site/drizzle/", import.meta.url)
    for (const name of readdirSync(migrations)
      .filter((n) => n.endsWith(".sql"))
      .sort()) {
      if (
        sql.prepare("SELECT name FROM local_migrations WHERE name=?").get(name)
      )
        continue
      sql.exec("BEGIN")
      try {
        sql.exec(readFileSync(new URL(name, migrations), "utf8"))
        sql.prepare("INSERT INTO local_migrations VALUES (?)").run(name)
        sql.exec("COMMIT")
      } catch (error) {
        sql.exec("ROLLBACK")
        throw error
      }
    }
    function prepare(query, args = []) {
      const stmt = sql.prepare(query)
      return {
        bind: (...values) => prepare(query, values),
        first: () => stmt.get(...args),
        all: () => ({ results: stmt.all(...args) }),
        run: () => ({ meta: stmt.run(...args) }),
      }
    }
    connection = {
      prepare,
      batch(statements) {
        sql.exec("BEGIN")
        try {
          const result = statements.map((s) => s.run())
          sql.exec("COMMIT")
          return result
        } catch (error) {
          sql.exec("ROLLBACK")
          throw error
        }
      },
    }
    return connection
  }
  function configure(server) {
    server.middlewares.use("/api/workspace", async (req, res, next) => {
      try {
        const headers = new Headers()
        for (const name of ["cookie", "content-type", "origin"])
          if (typeof req.headers[name] === "string")
            headers.set(name, req.headers[name])
        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        const request = new Request(
          "http://" + req.headers.host + "/api/workspace",
          {
            method: req.method,
            headers,
            body: chunks.length ? Buffer.concat(chunks) : undefined,
          }
        )
        const response = await api(request, { DB: database() })
        res.writeHead(response.status, Object.fromEntries(response.headers))
        res.end(await response.text())
      } catch (error) {
        next(error)
      }
    })
  }
  return {
    name: "unclefix-workspace",
    configureServer: configure,
    configurePreviewServer: configure,
  }
}
