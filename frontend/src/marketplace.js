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
const profiles = ["Ravi Patel", "Meera Shah", "Arjun Das"]
const sampleReviews = [
  ["Fixed the leak and left the kitchen tidy.", 5],
  ["Explained the repair before starting.", 5],
  ["Arrived on time and did careful work.", 4],
]
const seed = {
  city: "Mumbai",
  worker: 0,
  payouts: [],
  jobs: [
    {
      id: "tap",
      title: "Leaking kitchen tap",
      city: "Mumbai",
      cat: "Plumbing",
      desc: "The kitchen tap drips even when the handle is closed.",
      stage: "Open",
      offers: [
        { worker: 0, price: 650 },
        { worker: 1, price: 720 },
      ],
      sample: true,
    },
    {
      id: "fan",
      title: "Install a ceiling fan",
      city: "Mumbai",
      cat: "Electrical",
      desc: "Fit a new ceiling fan in the living room.",
      stage: "Open",
      offers: [],
      sample: true,
    },
  ],
}
const key = "unclefix.design.v1"
let state
try {
  state = JSON.parse(localStorage.getItem(key))
} catch {}
state ??= structuredClone(seed)
let route, active, noticeTimer
function persist() {
  localStorage.setItem(key, JSON.stringify(state))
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
  return (
    Math.round(
      state.jobs
        .filter((j) => paid(j) && j.chosen === state.worker)
        .reduce((n, j) => n + net(j), 0) *
        100 -
        state.payouts
          .filter((p) => p.worker === state.worker)
          .reduce((n, p) => n + Math.round(p.amount * 100), 0)
    ) / 100
  )
}
function render() {
  route = location.hash.slice(1)
  if (!["overview", "jobs", "worker"].includes(route)) route = "overview"
  const work = route === "worker"
  $("home").hidden = route !== "overview"
  $("extra").hidden = route !== "jobs"
  $("place").textContent = state.city
  document.querySelectorAll("nav a").forEach((a) => {
    if (a.hash === "#" + route) a.setAttribute("aria-current", "page")
    else a.removeAttribute("aria-current")
  })
  $("boardtitle").textContent = work ? "Worker desk" : "My jobs"
  $("boardhint").textContent = work
    ? "Browse jobs in " + state.city + " and manage your earnings."
    : "Follow applications and manage your repairs."
  const last = state.payouts.filter((p) => p.worker === state.worker).at(-1)
  $("wallet").innerHTML = work
    ? '<div class="panel"><label>Preview worker profile<select id="identity">' +
      options(profiles, profiles[state.worker]) +
      '</select></label></div><div class="wallet flex"><div>Wallet balance<br><strong>' +
      money(balance()) +
      '</strong></div><button class="secondary" data-act="withdraw" ' +
      (balance() <= 0 ? "disabled" : "") +
      ">Withdraw funds</button></div>" +
      (last
        ? '<p class="meta">Latest demo withdrawal of ' +
          money(last.amount) +
          " credited on " +
          esc(new Date(last.date).toLocaleDateString()) +
          ".</p>"
        : "")
    : ""
  const jobs = work
    ? state.jobs.filter(
        (j) =>
          (j.stage === "Open" &&
            j.city.toLowerCase() === state.city.toLowerCase()) ||
          j.chosen === state.worker
      )
    : state.jobs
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
  const reviews = [
    sampleReviews[o.worker],
    ...state.jobs
      .filter((x) => x.chosen === o.worker && x.review)
      .map((x) => [x.review.text, x.review.stars]),
  ]
  const rating = (
    reviews.reduce((n, r) => n + Number(r[1]), 0) / reviews.length
  ).toFixed(1)
  return (
    '<div class="panel"><div class="flex"><h3>' +
    profiles[o.worker] +
    "</h3><strong>" +
    money(o.price) +
    "</strong></div><details><summary>★ " +
    rating +
    " / 5 · View reviews (" +
    reviews.length +
    ")</summary>" +
    reviews
      .map((r) => '<p class="meta">' + r[1] + "/5 — " + esc(r[0]) + "</p>")
      .join("") +
    "</details>" +
    (j.stage === "Open" ? act("choose", "Approve worker", o.worker) : "") +
    "</div>"
  )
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
      profiles[state.worker] +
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
    return newJob(b.dataset.new)
  if (b.dataset.job) return detail(b.dataset.job)
  const a = b.dataset.act
  if (!a) return
  if (a === "withdraw" && balance() > 0) return withdrawal()
  if (a === "claim" && balance() > 0) {
    state.payouts.push({
      worker: state.worker,
      amount: balance(),
      date: new Date().toISOString(),
    })
    persist()
    $("modal").close()
    return toast("Demo bank account credited")
  }
  const j = state.jobs.find((x) => x.id === active)
  if (!j) return
  if (a === "choose" && j.stage === "Open") {
    j.chosen = Number(b.dataset.val)
    j.stage = "Selected"
  }
  if (a === "confirm" && j.stage === "Selected") j.stage = "Booked"
  if (a === "finish" && j.stage === "Booked") j.stage = "Completed"
  if (a === "pay" && j.stage === "Completed") j.stage = "Paid"
  persist()
  detail(j.id)
})
document.addEventListener("submit", (e) => {
  e.preventDefault()
  const f = e.target,
    d = Object.fromEntries(new FormData(f))
  for (const k in d) d[k] = d[k].trim()
  if (Object.values(d).some((v) => !v))
    return toast("Please complete every field")
  const j = state.jobs.find((x) => x.id === active)
  if (f.id === "newjob") {
    state.jobs.unshift({
      ...d,
      id: crypto.randomUUID(),
      stage: "Open",
      offers: [],
    })
    state.city = d.city
    persist()
    $("modal").close()
    location.hash = "jobs"
    return toast("Job posted")
  }
  if (f.id === "cityform") {
    state.city = d.city
    persist()
    $("modal").close()
    return
  }
  if (
    f.id === "quote" &&
    j.stage === "Open" &&
    !j.offers.some((o) => o.worker === state.worker)
  )
    j.offers.push({ price: Number(d.price), worker: state.worker })
  if (f.id === "review" && paid(j) && !j.review)
    j.review = { text: d.text, stars: Number(d.stars) }
  persist()
  detail(j.id)
})
document.addEventListener("change", (e) => {
  if (e.target.id === "identity") {
    state.worker = profiles.indexOf(e.target.value)
    persist()
  }
})
window.addEventListener("hashchange", () => {
  if ($("modal").open) $("modal").close()
  render()
})
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
$("categories").innerHTML = cats
  .map(
    (c) =>
      '<button class="category" data-new="' +
      c +
      '">' +
      tile(c) +
      c +
      "</button>"
  )
  .join("")
render()
