const oldRoutes = new Map([
  ["jobs", "/client"], ["worker", "/worker"], ["login", "/login"], ["signup", "/signup"],
  ["worker-login", "/worker"], ["worker-signup", "/apply"], ["apply", "/apply"]
])
function syncSection() {
  const hash = location.hash.slice(1) || "overview"
  if (oldRoutes.has(hash)) {
    location.replace(oldRoutes.get(hash))
    return
  }
  document.querySelectorAll(".bar nav a").forEach(link => {
    if (link.hash === "#" + hash) link.setAttribute("aria-current", "page")
    else link.removeAttribute("aria-current")
  })
}
async function syncEntry() {
  try {
    const response = await fetch("/api/session", {cache:"no-store"})
    if (!response.ok) return
    const session = await response.json()
    const email = sessionStorage.getItem("unclefix.demo.email")
    const role = session.role || (email === "worker@example.com" ? "worker" : email === "customer@example.com" ? "customer" : null)
    const worker = role === "worker"
    $("loginNav").href = worker ? "/worker" : role ? "/client" : "/login"
    $("loginNav").textContent = worker ? "My work" : role ? "My repairs" : "Sign in"
    $("workerAction").href = worker ? "/worker" : "/apply"
    $("workerAction").textContent = worker ? "Open worker desk" : "Apply to find work"
    $("workerEntry").hidden = worker
    for (const link of document.querySelectorAll("[data-repair]")) link.hidden = worker
  } catch { /* The sign-in and booking links also work without session personalization. */ }
}
window.addEventListener("hashchange", syncSection)
window.addEventListener("pageshow", syncEntry)
syncSection()
