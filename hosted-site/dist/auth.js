const registering = location.pathname === "/signup"
const form = $("accountSetup")
const heading = registering ? "Create an account" : "Sign in"
document.title = heading + " | UncleFix"
$("entryTitle").textContent = heading
$("entryHint").textContent = new URLSearchParams(location.search).get("join") === "worker"
  ? "Use your UncleFix account to request worker access."
  : "Access your repairs and bookings with your email."
$("profileName").hidden = !registering
form.elements.name.required = registering
form.elements.password.minLength = registering ? 12 : 1
form.elements.password.autocomplete = registering ? "new-password" : "current-password"
$("passwordHint").hidden = !registering
$("authSwitch").href = (registering ? "/login" : "/signup") + location.search
$("authSwitch").textContent = registering ? "Already have an account? Sign in" : "Create an account"
$("continue").textContent = heading

form.addEventListener("submit", async event => {
  event.preventDefault()
  const button = $("continue")
  button.disabled = true
  $("authError").textContent = ""
  try {
    const response = await fetch("/api/workspace", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({...Object.fromEntries(new FormData(form)), action: registering ? "register" : "login"})
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || "Please try again.")
    form.reset()
    // The entry route resolves the destination from the new session and booking intent.
    location.replace(location.pathname + location.search)
  } catch (error) {
    $("authError").textContent = error.message
    button.disabled = false
  }
})
window.addEventListener("pageshow", event => { if (event.persisted) location.reload() })
