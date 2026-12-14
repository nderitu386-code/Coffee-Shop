(() => {
  const $ = id => document.getElementById(id);
  const dialog = $("checkout-dialog");
  const form = $("checkout-form");
  const chip = $("cart-chip");
  const msg = $("co-msg");
  const money = n => "KSh " + n.toLocaleString();
  const pick = name => form.querySelector(`input[name="${name}"]:checked`).value;
  const say = text => { msg.textContent = text; };
  let geo = null;

  form.noValidate = true;   // we show our own messages

  function totals() {
    const cart = KC.getCart();
    const sub = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const delivery = pick("co-method") === "delivery";
    const fee = delivery ? Number($("co-zone").selectedOptions[0].dataset.fee) || 0 : 0;
    return { cart, sub, fee, total: sub + fee, delivery };
  }

  function renderChip() {
    const cart = KC.getCart();
    const count = cart.reduce((s, i) => s + i.qty, 0);
    const sub = cart.reduce((s, i) => s + i.price * i.qty, 0);
    chip.classList.toggle("show", count > 0);
    chip.textContent = `🛒 ${count} item${count > 1 ? "s" : ""} · ${money(sub)} · Checkout`;
  }

  function render() {
    const { cart, sub, fee, total, delivery } = totals();
    $("co-items").innerHTML = cart.map((i, n) => `
      <li>
        <span class="co-name">${i.qty} × ${KC.esc(i.name)}
          ${i.notes ? `<br><small>📝 ${KC.esc(i.notes)}</small>` : ""}</span>
        <span>${money(i.price * i.qty)}</span>
        <button type="button" data-remove="${n}" aria-label="Remove ${KC.esc(i.name)}">✕</button>
      </li>`).join("");
    $("co-sub").textContent = money(sub);
    $("co-fee").textContent = delivery ? money(fee) : "Free";
    $("co-total").textContent = money(total);
    $("co-submit").textContent = pick("co-pay") === "mpesa" ? `Pay ${money(total)} with M-Pesa` : "Place order";
    $("co-submit").disabled = cart.length === 0;
  }

  function toggleDelivery() {
    $("co-delivery").hidden = pick("co-method") !== "delivery";
    render();
  }

  form.addEventListener("change", toggleDelivery);

  $("co-items").addEventListener("click", e => {
    if (e.target.dataset.remove === undefined) return;
    KC.removeFromCart(Number(e.target.dataset.remove));
    if (KC.getCart().length === 0) dialog.close();
  });

  $("co-locate").addEventListener("click", () => {
    const out = $("co-geo");
    if (!navigator.geolocation) { out.textContent = " Location not supported here."; return; }
    out.textContent = " Finding you…";
    navigator.geolocation.getCurrentPosition(
      p => { geo = { lat: +p.coords.latitude.toFixed(5), lng: +p.coords.longitude.toFixed(5) }; out.textContent = " ✅ Location attached"; },
      () => { out.textContent = " Couldn't get it. Please type your landmark."; }
    );
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    try {
      const t = totals();
      const name = $("co-name").value.trim();
      const phone = $("co-phone").value.trim().replace(/\s+/g, "");

      if (t.cart.length === 0) return say("Your cart is empty.");
      if (!name) return say("Please enter your name.");
      if (!/^(?:\+?254|0)[17]\d{8}$/.test(phone)) return say("Enter a valid phone number, like 0712345678.");
      if (t.delivery && !$("co-zone").value) return say("Please choose your delivery area.");
      if (t.delivery && !$("co-address").value.trim()) return say("Add a street or landmark for delivery.");

      const pay = pick("co-pay");
      $("co-submit").disabled = true;

      const finish = () => {
        try {
          const order = KC.placeOrder({
            customer: { name, phone },
            items: t.cart,
            method: t.delivery ? "delivery" : "pickup",
            delivery: t.delivery
              ? { zone: $("co-zone").value, address: $("co-address").value.trim(), geo }
              : null,
            subtotal: t.sub, fee: t.fee, total: t.total,
            payment: {
              method: pay,
              status: pay === "mpesa" ? "Paid (simulated)" : "Pay on " + (t.delivery ? "delivery" : "pickup")
            }
          });
          const mine = JSON.parse(localStorage.getItem("kc_mine") || "[]");
          mine.push(order.id);
          localStorage.setItem("kc_mine", JSON.stringify(mine));
          say(`🎉 Order ${order.id} received! Opening your tracker…`);
          setTimeout(() => { location.href = "Order.html?id=" + order.id; }, 2200);
        } catch (err) {
          console.error(err);
          say("Something went wrong: " + err.message);
          $("co-submit").disabled = false;
        }
      };

      if (pay === "mpesa") {
        say(`📲 Sending M-Pesa prompt to ${phone}… enter your PIN on your phone.`);
        setTimeout(finish, 3000);
      } else {
        finish();
      }
    } catch (err) {
      console.error(err);
      say("Something went wrong: " + err.message);
    }
  });

  const open = () => { say(""); toggleDelivery(); dialog.showModal(); };
  chip.addEventListener("click", open);
  chip.addEventListener("keydown", e => { if (e.key === "Enter") open(); });
  $("co-close").addEventListener("click", () => dialog.close());
  document.addEventListener("kc:cart", () => { renderChip(); if (dialog.open) render(); });

  renderChip();
})();