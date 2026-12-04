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
let active, noticeTimer
const role = () => state.account?.role
async function refresh(action, fields = {}) {
  const response = await fetch("/api/workspace", action ? {
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({...fields, action})
  } : {cache:"no-store"})
  const result = await response.json()
  if (response.status === 401 || (response.ok && !result.account)) {
    location.replace("/login" + (location.pathname === "/apply" ? "?join=worker" : ""))
    return false
  }
  if ((result.account?.role === "worker") !== (location.pathname === "/worker") && response.ok) {
    location.replace(result.account.role === "worker" ? "/worker" : "/client")
    return false
  }
  if (!response.ok) throw new Error(result.error || "Please try again.")
  state = {city:"Mumbai", jobs:[], ...result, worker:result.account?.id}
  render()
  return true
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
function renderApplication() {
  const body = $("applicationBody")
  if (state.application) {
    body.textContent = state.application === "pending" ? "Your request is awaiting review. Check back here for the decision." : "Your worker request was declined."
    return
  }
  const email = esc(state.account.email)
  if (!state.emailVerified) {
    body.innerHTML = '<p>Verify ' + email + ' with ChatGPT to link this request to your email.</p><a class="primary" target="_top" href="/signin-with-chatgpt?return_to=%2Fapply">Verify email</a>'
    return
  }
  body.innerHTML = '<p>Apply as ' + email + '. The UncleFix owner will review your request.</p><form id="workerRequest"><label>Your trade<input name="trade" maxlength="100" required placeholder="e.g. Plumbing"></label><label>City you serve<input name="city" maxlength="60" required autocomplete="address-level2"></label>' + submit("Send worker request") + '</form>'
}
function renderReviews() {
  $("reviewList").innerHTML = state.requests.length ? state.requests.map(r =>
    '<article><h3>' + esc(r.name) + '</h3><p>' + esc(r.email) + ' · ' + esc(r.trade) + ' · ' + esc(r.city) + '</p><button class="primary" data-review="approve" data-applicant="' + Number(r.account) + '">Approve worker</button> <button class="secondary" data-review="decline" data-applicant="' + Number(r.account) + '">Decline</button></article>'
  ).join("") : "<p>No pending worker requests.</p>"
}
async function reviewAction(action,data,button) {
  button.disabled = true
  try {
    if (!await refresh(action,data)) return
    toast(action === "apply" ? "Request submitted" : "Decision saved")
  } catch (error) {toast(error.message)}
  finally {button.disabled = false}
}
function render() {
  const work = role() === "worker"
  const applying = location.pathname === "/apply"
  $("loading").hidden = true
  $("desk").hidden = false
  $("workspaceName").textContent = work ? "Worker workspace" : "Client workspace"
  $("accountName").textContent = state.account.name
  $("deskNav").href = work ? "/worker" : "/client"
  $("deskNav").textContent = work ? "My work" : "My repairs"
  $("applyNav").hidden = work
  const current = applying ? $("applyNav") : $("deskNav")
  current.setAttribute("aria-current", "page")
  $("place").textContent = state.city
  $("application").hidden = !applying
  if (applying) renderApplication()
  $("review").hidden = !state.requests || applying
  if (!$("review").hidden) renderReviews()
  $("board").hidden = applying
  $("extra").hidden = work
  $("summary").hidden = work
  if (!work) {
    $("progressCount").textContent = state.jobs.filter(j => ["Open","Selected","Booked"].includes(j.stage)).length
    $("quoteCount").textContent = state.jobs.filter(j => j.stage === "Open").reduce((sum,j) => sum + j.offers.length,0)
    $("paymentCount").textContent = state.jobs.filter(j => j.stage === "Completed").length
  }
  $("boardtitle").textContent = work ? "My work" : "My repairs"
  $("boardhint").textContent = work ? "Browse jobs in " + state.city + " and manage your earnings." : "Track your repairs, compare quotes and manage bookings."
  $("listTitle").textContent = work ? "Local jobs and bookings" : "Repair requests"
  document.title = (applying ? "Worker access" : $("boardtitle").textContent) + " | UncleFix"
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
  const work = role() === "worker",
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
          '<form id="jobReview" class="panel"><label>Rate the work<select name="stars">' +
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
  if (b.dataset.review) return reviewAction(b.dataset.review,{applicant:b.dataset.applicant},b)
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
  if (b.id === "extra") return newJob("")
  if (b.dataset.job) return detail(b.dataset.job)
  const a = b.dataset.act
  if (!a) return
  if (a === "withdraw" && balance() > 0) return withdrawal()
  commit(a,{id:active,value:b.dataset.val},b)
})
async function commit(action, data, button) {
  if (button) button.disabled = true
  try {
    if (!await refresh(action,data)) return
    if (["newjob","cityform","claim"].includes(action)) {
      $("modal").close()
      if (action === "newjob") {toast("Job posted")}
      if (action === "claim") toast("Demo withdrawal recorded")
    } else detail(active)
  } catch (error) {toast(error.message)}
  finally {if (button) button.disabled = false}
}
document.addEventListener("submit", e => {
  e.preventDefault()
  const form = e.target
  const data = Object.fromEntries(new FormData(form))
  if (form.id === "workerRequest") {
    reviewAction("apply",data,e.submitter)
    return
  }
  commit(form.id === "jobReview" ? "review" : form.id,{...data,id:active},e.submitter)
})
$("logoutNav").addEventListener("click", async () => {
  const button = $("logoutNav")
  button.disabled = true
  try {
    const response = await fetch("/api/workspace", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"logout"})})
    if (!response.ok) throw new Error("Could not sign out. Try again.")
    location.replace("/")
  } catch (error) { toast(error.message); button.disabled = false }
})
async function start() {
  try {
    if (!await refresh()) return
    $("loadError").hidden = true
    const url = new URL(location.href)
    if (location.pathname === "/client" && url.searchParams.has("repair")) {
      const category = url.searchParams.get("repair")
      url.searchParams.delete("repair")
      history.replaceState(null, "", url)
      newJob(cats.includes(category) ? category : "")
    }
  } catch {
    $("loading").hidden = true
    $("loadError").hidden = false
  }
}
$("retry").onclick = start
window.addEventListener("pageshow", event => { if (event.persisted) location.reload() })
start()
