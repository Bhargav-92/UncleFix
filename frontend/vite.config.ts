import path from "path"
import { workspaceDev } from "./scripts/workspace-dev.mjs"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), workspaceDev()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@unclefix/shared": path.resolve(__dirname, "../shared/schemas/index.ts"),
    },
  },
})
