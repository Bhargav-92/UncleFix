import { existsSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { build } from "vite"

// In the Sites source checkout the worker lives at the root. In the monorepo
// it lives in hosted-site/ alongside frontend/.
const root = new URL("../../", import.meta.url)
const site = existsSync(new URL(".openai/hosting.json", root))
  ? root
  : new URL("hosted-site/", root)

await build({
  mode: "hosted",
  base: "/webapp/",
  publicDir: false,
  build: {
    outDir: fileURLToPath(new URL("dist/webapp/", site)),
    emptyOutDir: true,
  },
})
await import(new URL("build.mjs", site))
