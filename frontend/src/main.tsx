import { createRoot } from "react-dom/client"
import App from "./routes/app"
import "./index.css"

const joinRole = new URLSearchParams(location.search).get("join")
if (joinRole)
  history.replaceState(
    null,
    "",
    joinRole === "worker" ? "#worker-login" : "#login"
  )
createRoot(document.getElementById("root")!).render(<App />)
