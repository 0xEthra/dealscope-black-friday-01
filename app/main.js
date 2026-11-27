import { deals } from "./data.js";
import { state, homeView, dealView, aboutView } from "./views.js";

const app = document.getElementById("app");

function render() {
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/(.+)$/);
  if (dealMatch) {
    const deal = deals.find((d) => d.id === dealMatch[1]);
    app.innerHTML = deal ? dealView(deal) : homeView();
  } else if (hash === "#/about") {
    app.innerHTML = aboutView();
  } else {
    app.innerHTML = homeView();
    wire();
  }
  window.scrollTo(0, 0);
}

function wire() {
  const q = document.getElementById("q");
  q.addEventListener("input", () => { state.q = q.value; refreshGrid(); });
  document.querySelectorAll("[data-cat]").forEach((b) =>
    b.addEventListener("click", () => { state.cat = b.dataset.cat; render(); }));
  const on = (id, key, cast) => {
    const el = document.getElementById(id);
    el.addEventListener("change", () => { state[key] = cast ? cast(el.value) : el.value; refreshGrid(); });
  };
  on("store", "store"); on("verdict", "verdict"); on("sort", "sort"); on("minOff", "minOff", Number);
}

function refreshGrid() {
  const keep = document.activeElement && document.activeElement.id;
  const pos = keep === "q" ? document.getElementById("q").selectionStart : null;
  app.innerHTML = homeView();
  wire();
  if (keep) { const el = document.getElementById(keep); el.focus(); if (pos !== null) el.setSelectionRange(pos, pos); }
}

window.addEventListener("hashchange", render);
render();
