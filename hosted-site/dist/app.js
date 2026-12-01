const $ = (id) => document.getElementById(id)
const paths = {
  tool: "M14.8 6.2a5 5 0 0 0-6.4 6.4l-5.3 5.3a2.1 2.1 0 0 0 3 3l5.3-5.3a5 5 0 0 0 6.4-6.4l-3 3-3-3z",
  pin: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  down: "m6 9 6 6 6-6",
  next: "m9 5 7 7-7 7",
  plus: "M12 5v14M5 12h14",
  Plumbing:
    "M3 11h11v3h5v-3a5 5 0 0 0-5-5h-2V3m-5 0h9M3 8v6M17 17s-3 3-1 4c3 2 5-1 1-4z",
  Electrical: "m13 2-9 12h7l-1 8 10-13h-8z",
  Carpentry: "m3 16 12-12 6 6L9 22z M7 15l2 2m1-5 2 2m1-5 2 2",
  Cleaning: "m12 10 5-8 3 2-5 8 M9 9l7 4-2 7c-4 1-9-1-12-4z M6 17l4-4m0 6 3-5",
  Other: "M3 10h18v10H3z M8 10V6h8v4 M3 14h18m-11-1v3h4v-3",
}
const icon = (key) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  paths[key] +
  '"/></svg>'
const cats = ["Plumbing", "Electrical", "Carpentry", "Cleaning", "Other"]
const tile = (c) =>
  '<span class="tile ' + c.toLowerCase() + '">' + icon(c) + "</span>"
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]
  )
const money = (n) =>
  "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 })
let state = {authenticated:false, account:null, city:"Mumbai", jobs:[]}
let ready = false
let route, active, noticeTimer
let pendingCategory = sessionStorage.getItem("pendingCategory")
const role = () => state.account?.role
async function refresh(action, fields = {}) {
  const response = await fetch("/api/workspace", action ? {
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({...fields, action})
  } : {cache:"no-store"})
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || "Please try again.")
  state = {city:"Mumbai", jobs:[], ...result, worker:result.account?.id}
  ready = true
  render()
}
function toast(s) {
  $("notice").textContent = s
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => ($("notice").textContent = ""), 2800)
}
function modal(title, body) {
  $("modaltitle").textContent = title
  $("modalbody").innerHTML = body
  if (!$("modal").open) $("modal").showModal()
}
const options = (arr, val) =>
  arr
    .map(
      (x) =>
        "<option " + (x === val ? "selected" : "") + ">" + esc(x) + "</option>"
    )
    .join("")
const submit = (s) => '<button class="primary" type="submit">' + s + "</button>"
const act = (a, s, v = "") =>
  '<button class="primary action" data-act="' +
  a +
  '" data-val="' +
  v +
  '">' +
  s +
  "</button>"
function newJob(cat) {
  modal(
    "Post a job",
    '<form id="newjob"><label>What needs fixing?<input name="title" maxlength="90" required placeholder="e.g. Leaking kitchen tap"></label><label>Category<select name="cat">' +
      options(cats, cat) +
      '</select></label><label>City<input name="city" maxlength="60" required value="' +
      esc(state.city) +
      '"></label><label>Describe the problem<textarea name="desc" rows="3" maxlength="1200" required></textarea></label>' +
      submit("Post job") +
      "</form>"
  )
}
const selected = (j) => j.offers.find((o) => o.worker === j.chosen)
const fee = (j) => Math.round(selected(j).price * 10) / 100
const net = (j) => Math.round((selected(j).price - fee(j)) * 100) / 100
const paid = (j) => j.stage === "Paid"
function balance() {
  return state.jobs.filter(j => paid(j) && !j.claimed && j.chosen === state.worker)
    .reduce((sum,j) => sum + net(j),0)
}
function render() {
  route = location.hash.slice(1) || "overview"
  if (role() === "worker") route = "worker"
  else if (role() === "customer" && !["overview","jobs"].includes(route)) route = "jobs"
  else if (!role() && !["overview","worker-login","signup","worker-signup"].includes(route)) route = route === "worker" ? "worker-login" : "login"
  const customer = role() === "customer"
  $("postLabel").textContent = customer ? "Post a job" : "Sign in to post a job"
  $("categories").innerHTML = cats.map(c => customer
    ? '<button class="category" data-new="' + c + '">' + tile(c) + c + '</button>'
    : '<div class="category">' + tile(c) + c + '</div>'
  ).join("")
  const work = role() === "worker"
  const login = ["login","worker-login","signup","worker-signup"].includes(route)
  $("account").hidden = !login
  $("home").hidden = route !== "overview"
  $("board").hidden = !role() || login
  $("city").hidden = !role()
  $("extra").hidden = route !== "jobs"
  $("place").textContent = state.city
  $("customerNav").hidden = role() !== "customer"
  $("workerNav").hidden = !work
  $("overviewNav").hidden = work
  $("loginNav").hidden = !!role()
  $("logoutNav").hidden = !state.authenticated
  $("accountSetup").hidden = !ready
  $("workerEntry").hidden = !!role()
  const workerEntry = route.startsWith("worker")
  const registering = route.endsWith("signup")
  const kind = workerEntry ? "worker" : "customer"
  const heading = registering ? "Create a " + kind + " account" : (workerEntry ? "Worker" : "Customer") + " sign-in"
  $("entryTitle").textContent = heading
  $("entryHint").textContent = workerEntry ? "Quote on local jobs and manage your bookings." : "Post a repair and follow your bookings."
  $("profileName").hidden = !registering
  $("profileName").querySelector("input").required = registering
  const password = $("accountSetup").elements.password
  password.minLength = registering ? 12 : 1
  password.autocomplete = registering ? "new-password" : "current-password"
  $("passwordHint").hidden = !registering
  $("authSwitch").href = "#" + (workerEntry ? "worker-" : "") + (registering ? "login" : "signup")
  $("authSwitch").textContent = registering ? "Already have an account? Sign in" : "Create a " + kind + " account"
  $("continue").textContent = registering ? "Create account" : "Sign in"
  if (login) document.title = heading + " | UncleFix"
  else document.title = (work ? "Worker desk" : route === "jobs" ? "My jobs" : "Local home services") + " | UncleFix"
  document.querySelectorAll("nav a").forEach((a) => {
    if (a.hash === "#" + route) a.setAttribute("aria-current", "page")
    else a.removeAttribute("aria-current")
  })
  $("boardtitle").textContent = work ? "Worker desk" : "My jobs"
  $("boardhint").textContent = work
    ? "Browse jobs in " + state.city + " and manage your earnings."
    : "Follow applications and manage your repairs."
  $("wallet").innerHTML = work
    ? '<div class="wallet flex"><div>Demo earnings available<br><strong>' + money(balance()) + '</strong></div><button class="secondary" data-act="withdraw" ' + (balance() <= 0 ? "disabled" : "") + '>Withdraw demo funds</button></div>' : ""
  const jobs = state.jobs
  $("rows").innerHTML =
    '<div class="joblist">' +
    (jobs.length
      ? jobs
          .map(
            (j) =>
              '<button class="row" data-job="' +
              esc(j.id) +
              '">' +
              tile(j.cat) +
              "<span><strong>" +
              esc(j.title) +
              '</strong><span class="meta">' +
              esc(j.city) +
              " / " +
              j.offers.length +
              " applicant" +
              (j.offers.length === 1 ? "" : "s") +
              '</span></span><span class="badge">' +
              j.stage +
              "</span>" +
              icon("next") +
              "</button>"
          )
          .join("")
      : '<p class="empty">No jobs here yet.</p>') +
    "</div>"
}
function profile(o, j) {
  return '<div class="panel"><div class="flex"><h3>' + esc(o.name) + '</h3><strong>' + money(o.price) + '</strong></div>' +
    (j.stage === "Open" ? act("choose", "Approve worker", o.worker) : "") +
    "</div>"
}
function detail(id) {
  active = id
  const j = state.jobs.find((x) => x.id === id)
  if (!j) return
  const work = route === "worker",
    own = j.chosen === state.worker
  let h =
    '<p class="meta">' +
    esc(j.cat) +
    " / " +
    esc(j.city) +
    " / " +
    j.stage +
    "</p><p>" +
    esc(j.desc) +
    "</p>"
  if (j.sample) h += '<p class="meta">Sample job</p>'
  if (j.stage === "Open") {
    if (work) {
      let o = j.offers.find((o) => o.worker === state.worker)
      h += o
        ? '<div class="panel">Your quote is ' +
          money(o.price) +
          ". Awaiting customer selection.</div>"
        : '<form id="quote" class="panel"><label>Your quote (₹)<input type="number" name="price" min="1" max="10000000" step=".01" required></label>' +
          submit("Apply for job") +
          "</form>"
    } else
      h +=
        '<h3 class="action">Applicants (' +
        j.offers.length +
        ")</h3>" +
        (j.offers.map((o) => profile(o, j)).join("") ||
          '<p class="muted">Workers in ' + esc(j.city) + " can now apply.</p>")
  } else {
    h += profile(selected(j), j)
    if (j.stage === "Selected")
      h +=
        work && own
          ? act("confirm", "Confirm booking")
          : '<p class="action">Waiting for worker confirmation.</p>'
    if (j.stage === "Booked")
      h +=
        work && own
          ? act("finish", "Mark work complete")
          : '<p class="action">Your worker has confirmed the booking.</p>'
    if (j.stage === "Completed")
      h += work
        ? '<p class="action">Awaiting customer payment.</p>'
        : act("pay", "Pay " + money(selected(j).price) + " (demo)")
    if (paid(j)) {
      h +=
        '<div class="panel"><h3>Payment receipt</h3><p>Customer paid ' +
        money(selected(j).price) +
        "<br>Platform fee (10%) " +
        money(fee(j)) +
        "<br>Worker earnings " +
        money(net(j)) +
        "</p></div>"
      if (j.review)
        h +=
          '<p class="action">Your job rating: ' +
          j.review.stars +
          "/5 — " +
          esc(j.review.text) +
          "</p>"
      else if (!work)
        h +=
          '<form id="review" class="panel"><label>Rate the work<select name="stars">' +
          options([5, 4, 3, 2, 1], 5) +
          '</select></label><label>Your review<textarea name="text" required maxlength="500"></textarea></label>' +
          submit("Save review") +
          "</form>"
    }
  }
  modal(j.title, h)
}
function withdrawal() {
  modal(
    "Withdraw earnings",
    '<div class="panel"><h3>' +
      money(balance()) +
      "</h3><p>Transfer to " +
      esc(state.account.name) +
      "’s demo bank account. This preview simulates same-day credit.</p></div>" +
      act("claim", "Confirm demo withdrawal")
  )
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button")
  if (!b) return
  if (b.hasAttribute("data-close")) return $("modal").close()
  if (b.id === "city")
    return modal(
      "Choose your city",
      '<form id="cityform"><label>City<input name="city" maxlength="60" required value="' +
        esc(state.city) +
        '"></label>' +
        submit("Update city") +
        "</form>"
    )
  if (b.dataset.new !== undefined || b.id === "extra")
    {
      if (!role()) {
        pendingCategory = b.dataset.new || ""
        sessionStorage.setItem("pendingCategory",pendingCategory)
        location.hash = "login"
        return
      }
      return newJob(b.dataset.new)
    }
  if (b.dataset.job) return detail(b.dataset.job)
  const a = b.dataset.act
  if (!a) return
  if (a === "withdraw" && balance() > 0) return withdrawal()
  commit(a,{id:active,value:b.dataset.val},b)
})
async function commit(action, data, button) {
  if (button) button.disabled = true
  try {
    await refresh(action,data)
    if (["join","newjob","cityform","claim"].includes(action)) {
      $("modal").close()
      if (action === "newjob") {location.hash = "jobs"; toast("Job posted")}
      if (action === "join") enterWorkspace()
      if (action === "claim") toast("Demo withdrawal recorded")
    } else detail(active)
  } catch (error) {toast(error.message)}
  finally {if (button) button.disabled = false}
}
function enterWorkspace() {
  location.hash = role() === "worker" ? "worker" : "jobs"
  sessionStorage.removeItem("pendingCategory")
  if (role() === "customer" && pendingCategory !== null) {
    const category = pendingCategory
    setTimeout(() => newJob(category), 0)
  }
  pendingCategory = null
}
document.addEventListener("submit", e => {
  e.preventDefault()
  const form = e.target
  const data = Object.fromEntries(new FormData(form))
  if (form.id === "accountSetup") {
    submitAccount(form,e.submitter)
    return
  }
  commit(form.id,{...data,id:active},e.submitter)
})
async function submitAccount(form,button) {
  const registering = route.endsWith("signup")
  const fields = Object.fromEntries(new FormData(form))
  fields.role = route.startsWith("worker") ? "worker" : "customer"
  button.disabled = true
  $("authError").textContent = ""
  try {
    await refresh(registering ? "register" : "login",fields)
    form.reset()
    enterWorkspace()
  } catch (error) {
    $("authError").textContent = error.message
  } finally {button.disabled = false}
}
$("logoutNav").addEventListener("click",async event => {
  event.preventDefault()
  try {
    const entry = role() === "worker" ? "worker-login" : "login"
    await refresh("logout")
    $("modal").close()
    $("modalbody").replaceChildren()
    active = null
    location.hash = entry
  } catch (error) {toast(error.message)}
})
window.addEventListener("hashchange", () => {
  if ($("modal").open) $("modal").close()
  $("authError").textContent = ""
  $("accountSetup").elements.password.value = ""
  render()
})
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
const joinRole = new URLSearchParams(location.search).get("join")
if (joinRole) history.replaceState(null,"",joinRole === "worker" ? "/#worker-login" : "/#login")
render()
async function start() {
  try {
    await refresh()
    $("loadError").hidden = true
    if (role() && (/login|signup/.test(location.hash) || pendingCategory !== null)) enterWorkspace()
  } catch {
    $("loadError").hidden = false
  }
}
$("retry").onclick = start
start()
