(() => {
  const $ = id => document.getElementById(id);
  const esc = s => KC.esc(s);
  const money = n => "KSh " + Number(n || 0).toLocaleString();
  const digits = s => String(s || "").replace(/\D/g, "").slice(-9);
  const mineIds = () => { try { return JSON.parse(localStorage.getItem("kc_mine")) || []; } catch { return []; } };
  const ago = iso => {
    const m = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000));
    return m < 1 ? "just now" : m < 60 ? m + " min ago" : Math.floor(m / 60) + " h " + (m % 60) + " min ago";
  };

  const ICON = { "New": "🧾", "Preparing": "☕", "Ready": "📦", "Out for delivery": "🛵", "Completed": "✅" };
  const STEPS = {
    pickup: [
      ["New", "Received", "We've got your order!"],
      ["Preparing", "Preparing", "Fresh from our kitchen"],
      ["Ready", "Ready", "Come collect it at the counter"],
      ["Completed", "Collected", "Enjoy! Asante sana"]
    ],
    delivery: [
      ["New", "Received", "We've got your order!"],
      ["Preparing", "Preparing", "Fresh from our kitchen"],
      ["Ready", "Packed", "Waiting for our rider"],
      ["Out for delivery", "On the way", "Your rider is heading to you"],
      ["Completed", "Delivered", "Enjoy! Asante sana"]
    ]
  };
  const eta = o => ({
    "New": "Usually ready in 15–20 minutes",
    "Preparing": "About 10 minutes to go",
    "Ready": o.method === "delivery" ? "Your rider leaves shortly" : "It's waiting for you",
    "Out for delivery": "Should reach you in 15–30 minutes",
    "Completed": "Thanks for choosing Kahawa Culture"
  })[o.status] || "";

  let currentId = null, lastP = 0, lastStatus = null;

  function render(order) {
    const steps = STEPS[order.method] || STEPS.pickup;
    const idx = steps.findIndex(s => s[0] === order.status);
    const cancelled = order.status === "Cancelled";
    const p = idx <= 0 ? 0 : idx / (steps.length - 1);
    const startP = order.id === currentId ? lastP : 0;
    const stop = steps[idx] || steps[0];

    const rows = order.items.map(i => `<tr>
      <td>${i.qty} × ${esc(i.name)}${i.notes ? `<br><small>📝 ${esc(i.notes)}</small>` : ""}</td>
      <td>${money(i.price * i.qty)}</td></tr>`).join("");

    const progress = cancelled
      ? '<p class="t-cancel">This order was cancelled. Please call us if you have questions.</p>'
      : `<p class="t-now">${ICON[order.status] || ""} ${esc(stop[2])}</p>
         <p class="t-eta">${eta(order)}</p>
         <div class="road" style="--n:${steps.length};--p:${startP}">
           <div class="road-bar"><div class="road-fill"></div></div>
           <span class="rider">${order.method === "delivery" ? "🛵" : "☕"}</span>
           <ol class="road-stops">${steps.map((s, i) =>
             `<li class="${i < idx ? "done" : i === idx ? "now" : ""}">
                <span class="dot">${i < idx ? "✓" : ICON[s[0]]}</span><b>${esc(s[1])}</b></li>`).join("")}</ol>
         </div>`;

    $("empty-state").hidden = true;
    $("tracker").hidden = false;
    $("tracker").innerHTML = `<article class="track-card">
      <div class="t-head">
        <div><h2>${esc(order.id)}</h2>
          <span class="t-placed">Placed <b data-ago="${esc(order.time)}">${ago(order.time)}</b></span></div>
        <span class="status-pill big">${cancelled ? "Cancelled" : esc(stop[1])}</span>
      </div>
      ${progress}
      <table class="t-table">${rows}
        <tr><td>Delivery</td><td>${order.fee ? money(order.fee) : "Free"}</td></tr>
        <tr class="t-grand"><td>Total</td><td>${money(order.total)}</td></tr>
      </table>
      <p><b>Payment:</b> ${esc(order.payment.status)}</p>
      ${order.delivery ? `<p><b>Delivering to:</b> ${esc(order.delivery.zone)}, ${esc(order.delivery.address)}</p>` : ""}
    </article>`;

    const road = $("tracker").querySelector(".road");
    if (road) setTimeout(() => road.style.setProperty("--p", p), 80);   // makes the bar slide
    currentId = order.id; lastP = p; lastStatus = order.status;
    renderMine();
  }

  function renderMine() {
    const orders = KC.getOrders();
    const mine = mineIds().slice().reverse().map(id => orders.find(o => o.id === id)).filter(Boolean);
    $("mine").hidden = mine.length < 2;
    $("mine-list").innerHTML = mine.map(o => `
      <button type="button" class="mine-item ${o.id === currentId ? "active" : ""}" data-open="${esc(o.id)}">
        <b>${esc(o.id)}</b><span class="status-pill">${esc(o.status)}</span><span>${money(o.total)}</span>
      </button>`).join("");
  }

  function toast(text) {
    let t = $("t-toast");
    if (!t) { t = document.createElement("div"); t.id = "t-toast"; t.className = "t-toast"; document.body.append(t); }
    t.textContent = text; t.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove("show"), 4500);
  }

  $("mine-list").addEventListener("click", e => {
    const btn = e.target.closest("[data-open]");
    const order = btn && KC.getOrders().find(o => o.id === btn.dataset.open);
    if (order) { currentId = null; render(order); $("tracker").scrollIntoView({ behavior: "smooth" }); }
  });

  $("track-form").addEventListener("submit", e => {
    e.preventDefault();
    const id = $("t-id").value.trim().toUpperCase();
    const phone = digits($("t-phone").value);
    const order = KC.getOrders().find(o => o.id === id && digits(o.customer.phone) === phone);
    if (!order) { $("t-msg").textContent = "No order found. Check the number and phone, and use the same browser you ordered on."; return; }
    $("t-msg").textContent = "";
    const mine = mineIds();
    if (!mine.includes(order.id)) { mine.push(order.id); localStorage.setItem("kc_mine", JSON.stringify(mine)); }
    currentId = null; render(order);
    $("lookup").open = false;
  });

  // live updates when staff change the status in the portal
  window.addEventListener("storage", e => {
    if (e.key !== "kc_orders" || !currentId) return;
    const order = KC.getOrders().find(o => o.id === currentId);
    if (!order) return;
    const changed = order.status !== lastStatus;
    render(order);
    if (changed) toast(`📣 Update: your order is now "${order.status}"`);
  });

  setInterval(() => {
    document.querySelectorAll("[data-ago]").forEach(el => { el.textContent = ago(el.dataset.ago); });
  }, 30000);

  // start: open the order from the link, or the latest one from this browser
  const orders = KC.getOrders();
  const ids = mineIds();
  const wanted = new URLSearchParams(location.search).get("id");
  const first = orders.find(o => o.id === wanted && ids.includes(o.id))
             || orders.find(o => o.id === ids[ids.length - 1]);
  if (first) render(first);
  else {
    $("empty-state").hidden = false;
    if (wanted) { $("t-id").value = wanted; $("lookup").open = true; }
  }
})();