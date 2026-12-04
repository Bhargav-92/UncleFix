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

document.querySelectorAll("[data-icon]").forEach(el => { el.innerHTML = icon(el.dataset.icon) })
