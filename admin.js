(() => {
  const $ = id => document.getElementById(id);
  const esc = s => KC.esc(s);
  const money = n => "KSh " + Number(n || 0).toLocaleString();
  const when = iso => new Date(iso).toLocaleString("en-KE",
    { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
 const STATUSES = ["New", "Preparing", "Ready", "Out for delivery", "Completed", "Cancelled"];
  const USER = "staff", PASS = "kahawa2026";   // demo only
  let lastCount = null;

  /* ---------- LOGIN ---------- */
  function enter() {
    $("login-screen").hidden = true;
    $("app").hidden = false;
    renderAll();
    renderMenu();
  }
  if (sessionStorage.getItem("kc_staff")) enter();

  $("login-form").addEventListener("submit", e => {
    e.preventDefault();
    if ($("login-user").value.trim() === USER && $("login-pass").value === PASS) {
      sessionStorage.setItem("kc_staff", "1");
      enter();
    } else {
      $("login-error").textContent = "Wrong username or password.";
      $("login-pass").value = "";
    }
  });
  $("logout").addEventListener("click", () => {
    sessionStorage.removeItem("kc_staff");
    location.reload();
  });

  /* ---------- TABS ---------- */
  document.querySelectorAll("[data-tab]").forEach(btn => btn.addEventListener("click", () => {
    document.querySelectorAll("[data-tab]").forEach(b => b.classList.toggle("active", b === btn));
    document.querySelectorAll(".panel").forEach(p => p.hidden = p.id !== "tab-" + btn.dataset.tab);
  }));

  /* ---------- ORDERS ---------- */
  function orderCard(o) {
    const items = o.items.map(i => `${i.qty}× ${esc(i.name)}`).join(", ");
    const noted = o.items.some(i => i.notes);
    return `<article class="order st-${o.status.toLowerCase().replace(/\s+/g, "-")}">
      <div class="o-head"><strong>${esc(o.id)}</strong>
        <span class="pill">${esc(o.method)}</span><time>${when(o.time)}</time></div>
      <p>${esc(o.customer.name)} · ${esc(o.customer.phone)}</p>
      <p class="muted">${items}</p>
      ${noted ? '<p class="flag">⚠ Has allergy / notes</p>' : ""}
      <div class="o-foot"><strong>${money(o.total)}</strong>
        <select data-status="${esc(o.id)}" aria-label="Status">
          ${STATUSES.filter(s => s !== "Out for delivery" || o.method === "delivery").map(s => `<option ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}
        </select>
        <button data-view="${esc(o.id)}">Details</button></div>
    </article>`;
  }

  function renderOrders() {
    const f = $("o-filter").value;
    const q = $("o-search").value.trim().toLowerCase();
    let list = KC.getOrders().slice().reverse();
    if (f !== "all") list = list.filter(o => o.status === f);
    if (q) list = list.filter(o => (o.id + o.customer.name + o.customer.phone).toLowerCase().includes(q));
    $("orders-list").innerHTML = list.length
      ? list.map(orderCard).join("") : '<p class="empty">No orders match.</p>';
  }

  function setStatus(id, status) {
    const all = KC.getOrders();
    const order = all.find(o => o.id === id);
    if (!order) return;
    order.status = status;
    KC.saveOrders(all);
    renderAll();
  }

  function openDetails(id) {
    const o = KC.getOrders().find(x => x.id === id);
    if (!o) return;
    const d = o.delivery;
    const rows = o.items.map(i => `<tr>
      <td>${i.qty} × ${esc(i.name)}${i.notes ? `<br><small class="warn">⚠ ${esc(i.notes)}</small>` : ""}</td>
      <td>${money(i.price * i.qty)}</td></tr>`).join("");
    const pin = d && d.geo
      ? `<br><a href="https://www.google.com/maps?q=${d.geo.lat},${d.geo.lng}" target="_blank" rel="noopener">📍 Open pinned location</a>` : "";
    $("detail-body").innerHTML = `
      <h2>${esc(o.id)}</h2>
      <p class="muted">${when(o.time)} · ${esc(o.status)}</p>
      <p><b>${esc(o.customer.name)}</b> · <a href="tel:${esc(o.customer.phone)}">${esc(o.customer.phone)}</a></p>
      <table class="receipt">${rows}
        <tr><td>Subtotal</td><td>${money(o.subtotal)}</td></tr>
        <tr><td>Delivery</td><td>${o.fee ? money(o.fee) : "Free"}</td></tr>
        <tr class="grand"><td>Total</td><td>${money(o.total)}</td></tr>
      </table>
      <p><b>Payment:</b> ${o.payment.method === "mpesa" ? "M-Pesa" : "Cash"} · ${esc(o.payment.status)}</p>
      <p><b>Collection:</b> ${esc(o.method)}</p>
      ${d ? `<p><b>Area:</b> ${esc(d.zone)}<br><b>Address:</b> ${esc(d.address)}${pin}</p>` : ""}`;
    $("detail-dialog").showModal();
  }

  /* ---------- OVERVIEW ---------- */
  function renderOverview() {
    const all = KC.getOrders();
    const live = all.filter(o => o.status !== "Cancelled");
    const today = new Date().toDateString();
    const todays = live.filter(o => new Date(o.time).toDateString() === today);

    $("stat-new").textContent = all.filter(o => o.status === "New").length;
    $("stat-today").textContent = todays.length;
    $("stat-revenue").textContent = money(todays.reduce((s, o) => s + o.total, 0));

    const ratings = KC.getFeedback().map(f => Number(f.rating || f.stars)).filter(n => n >= 1 && n <= 5);
    $("stat-rating").textContent = ratings.length
      ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) + " ★" : "—";

    const days = [...Array(7)].map((_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d;
    });
    const totals = days.map(d => live
      .filter(o => new Date(o.time).toDateString() === d.toDateString())
      .reduce((s, o) => s + o.total, 0));
    const max = Math.max(...totals, 1);
    $("chart").innerHTML = days.map((d, i) => `<div class="bar-col">
      <span class="bar-val">${totals[i] ? totals[i].toLocaleString() : ""}</span>
      <div class="track"><div class="bar" style="height:${(totals[i] / max) * 100}%"></div></div>
      <span class="bar-day">${d.toLocaleDateString("en-KE", { weekday: "short" })}</span></div>`).join("");

    const recent = all.slice(-4).reverse();
    $("recent-list").innerHTML = recent.length
      ? recent.map(orderCard).join("")
      : '<p class="empty">No orders yet. Place one from the menu page, or load sample data in the Data tab.</p>';

    const newCount = all.filter(o => o.status === "New").length;
    $("new-badge").textContent = newCount;
    $("new-badge").hidden = newCount === 0;
  }

  /* ---------- FEEDBACK ---------- */
  function renderFeedback() {
    const list = KC.getFeedback().map((f, i) => ({ f, i })).reverse();
    $("feedback-list").innerHTML = list.length ? list.map(({ f, i }) => {
      const rating = Math.round(Number(f.rating || f.stars)) || 0;
      const stars = rating >= 1 && rating <= 5
        ? `<p class="stars">${"★".repeat(rating)}${"☆".repeat(5 - rating)}</p>` : "";
      const fields = Object.entries(f)
        .filter(([k]) => !["time", "rating", "stars", "demo"].includes(k))
        .map(([k, v]) => `<p><b>${esc(k)}:</b> ${esc(v)}</p>`).join("");
      return `<article class="fb">${stars}${fields}
        <footer><span>${f.time ? when(f.time) : ""}</span>
        <button data-delfb="${i}">Delete</button></footer></article>`;
    }).join("") : '<p class="empty">No feedback yet.</p>';
  }

  /* ---------- MENU (sold out) ---------- */
  const readSold = () => {
    try { return JSON.parse(localStorage.getItem("kc_soldout")) || []; } catch { return []; }
  };
  async function renderMenu() {
    const box = $("menu-list");
    try {
      const res = await fetch("bakery.json");
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      const sold = readSold();
      box.innerHTML = data.bakery.map(i => `<label class="menu-row">
        <img src="${esc(i.image)}" alt="">
        <span><b>${esc(i.name)}</b><br><small class="muted">${money(i.price)} · ${esc(i.category)}</small></span>
        <input type="checkbox" data-sold="${esc(i.name)}" ${sold.includes(i.name) ? "checked" : ""}>
        <span>Sold out</span></label>`).join("");
    } catch (err) {
      box.textContent = "Could not load bakery.json. Open the site with Live Server.";
    }
  }
  $("menu-list").addEventListener("change", () => {
    const sold = [...document.querySelectorAll("[data-sold]:checked")].map(c => c.dataset.sold);
    localStorage.setItem("kc_soldout", JSON.stringify(sold));
    toast("Menu updated");
  });

  /* ---------- DATA TOOLS ---------- */
  function seedData() {
    const people = [["Wanjiru M.", "0712345678"], ["Brian O.", "0722111222"], ["Amina H.", "0733555777"],
                    ["Kevin K.", "0700123456"], ["Grace N.", "0799888777"]];
    const menu = [["Mandazi", 40], ["Mahamri", 50], ["Butter Croissant", 150],
                  ["Cinnamon Roll", 200], ["Cheesecake", 300], ["Choc Chip Cookie", 80]];
    const states = ["Completed", "Completed", "Completed", "Completed", "Cancelled", "Ready", "Preparing", "New", "New"];
    const ago = [5, 4, 3, 2, 1, 0, 0, 0, 0];
    const orders = KC.getOrders();

    states.forEach((status, n) => {
      const [name, phone] = people[n % people.length];
      const items = [0, 1].slice(0, 1 + (n % 2)).map(k => {
        const [iname, price] = menu[(n + k * 2) % menu.length];
        return { name: iname, price, qty: 1 + ((n + k) % 3), notes: n === 7 && k === 0 ? "No nuts please" : "" };
      });
      const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
      const delivery = n % 3 === 0;
      const fee = delivery ? 200 : 0;
      const paid = n % 2 === 1;
      orders.push({
        id: "KC-" + (700000 + n * 137 + Math.floor(Math.random() * 100)),
        time: new Date(Date.now() - ago[n] * 864e5 - n * 37 * 60000).toISOString(),
        status, demo: true,
        customer: { name, phone },
        items,
        method: delivery ? "delivery" : "pickup",
        delivery: delivery ? { zone: "Nearby estates", address: "Sample Estate, Block C", geo: null } : null,
        subtotal, fee, total: subtotal + fee,
        payment: { method: paid ? "mpesa" : "cash",
                   status: paid ? "Paid (simulated)" : "Pay on " + (delivery ? "delivery" : "pickup") }
      });
    });
    KC.saveOrders(orders);

    const fb = KC.getFeedback();
    [["Wanjiru M.", 5, "The mandazi were warm and perfect with chai!"],
     ["Brian O.", 4, "Great coffee, a little crowded at lunch."],
     ["Amina H.", 5, "Love the African touch on the menu. Will be back."]].forEach(([name, rating, message], i) =>
      fb.push({ name, rating, message, demo: true, time: new Date(Date.now() - i * 864e5).toISOString() }));
    KC.saveFeedback(fb);
    renderAll();
    toast("Sample data loaded");
  }

  $("seed").addEventListener("click", seedData);
  $("unseed").addEventListener("click", () => {
    KC.saveOrders(KC.getOrders().filter(o => !o.demo));
    KC.saveFeedback(KC.getFeedback().filter(f => !f.demo));
    renderAll();
    toast("Sample data removed");
  });
  $("clear-all").addEventListener("click", () => {
    if (!confirm("Delete ALL orders and feedback? This cannot be undone.")) return;
    KC.saveOrders([]);
    KC.saveFeedback([]);
    renderAll();
    toast("Everything cleared");
  });

  function exportCsv() {
    const safe = v => /^[=+\-@]/.test(String(v)) ? "'" + v : v;   // stops spreadsheet formulas
    const cell = v => `"${String(safe(v ?? "")).replace(/"/g, '""')}"`;
    const rows = [["Order", "Time", "Customer", "Phone", "Collection", "Area", "Items", "Total", "Status", "Payment"]];
    KC.getOrders().forEach(o => rows.push([
      o.id, o.time, o.customer.name, o.customer.phone, o.method,
      o.delivery ? o.delivery.zone : "",
      o.items.map(i => i.qty + "x " + i.name).join("; "),
      o.total, o.status, o.payment.status]));
    const blob = new Blob([rows.map(r => r.map(cell).join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "kahawa-orders.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }
  $("export-csv").addEventListener("click", exportCsv);

  /* ---------- EVENTS + LIVE UPDATES ---------- */
  document.addEventListener("click", e => {
    const view = e.target.closest("[data-view]");
    if (view) openDetails(view.dataset.view);
    const del = e.target.closest("[data-delfb]");
    if (del && confirm("Delete this feedback?")) {
      const list = KC.getFeedback();
      list.splice(Number(del.dataset.delfb), 1);
      KC.saveFeedback(list);
      renderAll();
    }
  });
  document.addEventListener("change", e => {
    if (e.target.dataset && e.target.dataset.status) setStatus(e.target.dataset.status, e.target.value);
  });
  $("o-filter").addEventListener("change", renderOrders);
  $("o-search").addEventListener("input", renderOrders);
  $("print-btn").addEventListener("click", () => window.print());

  // fires when ANOTHER tab (the customer) changes localStorage
  window.addEventListener("storage", e => {
    if (e.key !== "kc_orders" && e.key !== "kc_feedback") return;
    if (e.key === "kc_orders" && lastCount !== null && KC.getOrders().length > lastCount) {
      toast("🔔 New order received!");
    }
    renderAll();
  });

  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove("show"), 3500);
  }

  function renderAll() {
    renderOverview();
    renderOrders();
    renderFeedback();
    lastCount = KC.getOrders().length;
  }
})();