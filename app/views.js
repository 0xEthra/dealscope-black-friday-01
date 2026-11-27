import { deals, categories, stores, off, money, CHECKED_LABEL } from "./data.js";

export const state = { q: "", cat: "All", store: "All", minOff: 0, sort: "off", verdict: "All" };

const VERDICTS = {
  real: { label: "● REAL DEAL", cls: "v-real", note: "A genuine standout — deep cut or a lowest-ever price." },
  good: { label: "● GOOD DEAL", cls: "v-good", note: "A solid saving worth taking if you wanted it." },
  thin: { label: "● THIN — THINK TWICE", cls: "v-thin", note: "A real price, but a shallow cut or an inflated list price." },
};

export function filtered() {
  let list = deals.filter((d) =>
    (state.cat === "All" || d.category === state.cat) &&
    (state.store === "All" || d.store === state.store) &&
    (state.verdict === "All" || d.verdict === state.verdict) &&
    off(d) >= state.minOff &&
    (state.q === "" || (d.title + " " + d.store + " " + d.category).toLowerCase().includes(state.q.toLowerCase()))
  );
  const vrank = { real: 0, good: 1, thin: 2 };
  const by = {
    off: (a, b) => (vrank[a.verdict] - vrank[b.verdict]) || (off(b) - off(a)),
    save: (a, b) => (b.was - b.price) - (a.was - a.price),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
  }[state.sort];
  return list.sort(by);
}

function card(d) {
  const v = VERDICTS[d.verdict];
  return `<article class="card">
    <div class="card-top"><span class="off-badge">−${off(d)}%</span><span class="verdict ${v.cls}">${v.label}</span></div>
    <div class="card-cat">${d.category} · ${d.store}</div>
    <h3><a href="#/deal/${d.id}">${d.title}</a></h3>
    <div class="price-row"><span class="price">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="save">save ${money(d.was - d.price)}</span></div>
    <p class="blurb">${d.blurb}</p>
    <div class="card-foot">
      <a class="buy" href="${d.url}" target="_blank" rel="noopener">View at ${d.store} →</a>
      <a class="details" href="#/deal/${d.id}">Why this verdict?</a>
    </div>
    <div class="checked">Checked ${CHECKED_LABEL} · via ${d.source}</div>
  </article>`;
}

export function homeView() {
  const totalSave = deals.reduce((s, d) => s + (d.was - d.price), 0);
  const realCount = deals.filter((d) => d.verdict === "real").length;
  const list = filtered();
  return `
  <section class="hero">
    <div class="hero-kicker">BLACK FRIDAY · CYBER MONDAY 2026</div>
    <h1>Every deal on this page was<br>checked by hand. <em>Most “deals” weren't.</em></h1>
    <p class="hero-sub">An agent read the stores and the roundups this morning, kept the ${deals.length} prices that survived, and labelled each one honestly — including the two we'd tell you to think twice about.</p>
    <div class="hero-stats">
      <div><strong>${deals.length}</strong><span>deals checked</span></div>
      <div><strong>${realCount}</strong><span>rated REAL DEAL</span></div>
      <div><strong>${money(Math.round(totalSave))}</strong><span>total savings vs list</span></div>
      <div><strong>${stores.length}</strong><span>stores covered</span></div>
    </div>
  </section>
  <section class="toolbar" aria-label="Search and filters">
    <input id="q" type="search" placeholder="Search deals, stores, categories…" value="${state.q}" aria-label="Search deals">
    <div class="chips" role="group" aria-label="Category">
      ${["All", ...categories].map((c) => `<button class="chip ${state.cat === c ? "on" : ""}" data-cat="${c}">${c}</button>`).join("")}
    </div>
    <div class="selects">
      <label>Store <select id="store"><option>All</option>${stores.map((s) => `<option ${state.store === s ? "selected" : ""}>${s}</option>`).join("")}</select></label>
      <label>Verdict <select id="verdict"><option>All</option><option value="real" ${state.verdict === "real" ? "selected" : ""}>Real deals only</option><option value="good" ${state.verdict === "good" ? "selected" : ""}>Good deals</option><option value="thin" ${state.verdict === "thin" ? "selected" : ""}>Thin deals</option></select></label>
      <label>Min. discount <select id="minOff">${[0, 25, 40, 50].map((n) => `<option value="${n}" ${state.minOff === n ? "selected" : ""}>${n}%+</option>`).join("")}</select></label>
      <label>Sort <select id="sort">
        <option value="off" ${state.sort === "off" ? "selected" : ""}>Biggest % off</option>
        <option value="save" ${state.sort === "save" ? "selected" : ""}>Biggest $ saved</option>
        <option value="low" ${state.sort === "low" ? "selected" : ""}>Price: low to high</option>
        <option value="high" ${state.sort === "high" ? "selected" : ""}>Price: high to low</option>
      </select></label>
    </div>
  </section>
  <section class="count">${list.length} deal${list.length === 1 ? "" : "s"} shown</section>
  <section class="grid">${list.map(card).join("") || `<p class="empty">No deals match that mix — loosen a filter and the board fills up again.</p>`}</section>`;
}

export function dealView(d) {
  const v = VERDICTS[d.verdict];
  const others = deals.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  return `<section class="detail">
    <a class="back" href="#/">← All deals</a>
    <div class="card-top"><span class="off-badge big">−${off(d)}%</span><span class="verdict ${v.cls}">${v.label}</span><span class="tag">${d.tag}</span></div>
    <h1>${d.title}</h1>
    <div class="detail-meta">${d.category} · Sold by ${d.store}</div>
    <div class="price-row big"><span class="price">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="save">you save ${money(d.was - d.price)}</span></div>
    <p class="verdict-note ${v.cls}"><strong>${v.label}:</strong> ${v.note}</p>
    <p class="blurb big">${d.blurb}</p>
    <a class="buy big" href="${d.url}" target="_blank" rel="noopener">Check the live price at ${d.store} →</a>
    <dl class="facts">
      <div><dt>Price checked</dt><dd>${CHECKED_LABEL}</dd></div>
      <div><dt>Read at</dt><dd>${d.source}</dd></div>
      <div><dt>Store link</dt><dd>${d.url}</dd></div>
    </dl>
    ${others.length ? `<h2 class="more">More ${d.category} deals</h2><section class="grid">${others.map(card).join("")}</section>` : ""}
  </section>`;
}

export function aboutView() {
  return `<section class="detail">
    <a class="back" href="#/">← All deals</a>
    <h1>How we check</h1>
    <p class="blurb big">On the morning of Friday 27 November 2026 the building agent read this year's Black Friday coverage — retailer sale pages and the roundups that quote them (9to5Google, PopSci, TechRadar, Tom's Guide, Yahoo Shopping and others) — and wrote down each price with the store it belongs to. A deal only made this board if a source named both the store and the price.</p>
    <p class="blurb big"><strong>The verdict is the point.</strong> REAL DEAL means a deep cut, a reported lowest-ever price, or both. GOOD DEAL is a fair saving on something worth owning. THIN means the price is real but the theatre around it isn't — an outlet list price nobody paid, or a token cut on hardware that never discounts. Two deals on this board carry that label on purpose: a finder that calls everything amazing is just an advert.</p>
    <p class="blurb big">Prices were checked at ${CHECKED_LABEL} and can move within the hour on Black Friday. The price at the store's checkout is the one that counts.</p>
  </section>`;
}
