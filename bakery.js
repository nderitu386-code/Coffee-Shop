const categories = [
  { name: "African Favourites", line: "From the Swahili coast and Kenyan kitchens, baked with heritage." },
  { name: "Pastries", line: "Flaky, golden and buttery. Made to go with your coffee." },
  { name: "Cakes", line: "For birthdays, celebrations, or just a good Tuesday." },
  { name: "Bread & Loaves", line: "Warm slices made for sharing." },
  { name: "Cookies & Bites", line: "Small treats, big smiles." }
];

const dialog = document.getElementById("order-dialog");
const qtyInput = document.getElementById("od-qty");
const chip = document.getElementById("cart-chip");
const cart = [];
let current = null;

const slug = text => text.toLowerCase().replace(/[^a-z]+/g, "-");

// Fade tiles in as they scroll into view
const reveal = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add("visible");
      reveal.unobserve(e.target);
    }
  });
}, { threshold: 0.15 });

async function loadBakery() {
  const content = document.getElementById("bakery-content");
  const chips = document.getElementById("bakery-chips");
  try {
    const res = await fetch("bakery.json");
    const data = await res.json();

    categories.forEach(cat => {
      const items = data.bakery.filter(i => i.category === cat.name);
      if (items.length === 0) return;

      chips.insertAdjacentHTML("beforeend",
        `<a href="#cat-${slug(cat.name)}">${cat.name}</a>`);

      const block = document.createElement("div");
      block.className = "cat-block";
      block.id = "cat-" + slug(cat.name);
      block.innerHTML = `<div class="cat-head">
          <h3>${cat.name}</h3><p>${cat.line}</p><div class="kente-band"></div>
        </div>`;

      const grid = document.createElement("div");
      grid.className = "tile-grid";

      items.forEach((item, index) => {
        const tile = document.createElement("article");
        tile.className = "tile";
        tile.tabIndex = 0;
        tile.setAttribute("role", "button");
        tile.style.setProperty("--d", (index % 4) * 0.1 + "s");
        tile.innerHTML = `
          <div class="tile-img">
            ${cat.name === "African Favourites" ? '<span class="badge">African Favourite</span>' : ""}
            <img src="${item.image}" alt="${item.name}" loading="lazy">
            <span class="price-tag">KSh ${item.price}</span>
          </div>
          <div class="tile-body">
            <h4>${item.name}</h4>
            <p>${item.desc}</p>
            <span class="tile-cta">Order now</span>
          </div>`;
        tile.addEventListener("click", () => openOrder(item));
        tile.addEventListener("keydown", e => { if (e.key === "Enter") openOrder(item); });
        grid.appendChild(tile);
        reveal.observe(tile);
      });

      block.appendChild(grid);
      content.appendChild(block);
    });
  } catch (err) {
    content.textContent = "Could not load the bakery menu. Run the site with Live Server.";
    console.error(err);
  }
}

function openOrder(item) {
  current = item;
  dialog.returnValue = "";
  document.getElementById("od-img").src = item.image;
  document.getElementById("od-img").alt = item.name;
  document.getElementById("od-name").textContent = item.name;
  document.getElementById("od-desc").textContent = item.desc;
  document.getElementById("od-allergens").textContent =
    (item.allergens || []).join(", ") || "None listed";
  qtyInput.value = 1;
  document.getElementById("od-notes").value = "";
  updateTotal();
  dialog.showModal();
}

function updateTotal() {
  const qty = Number(qtyInput.value) || 1;
  const fee = Number(document.querySelector('input[name="od-method"]:checked').value);
  document.getElementById("od-total").textContent = current.price * qty + fee;
}

function addToCart() {
  cart.push({
    name: current.name,
    price: current.price,
    qty: Number(qtyInput.value) || 1,
    delivery: document.querySelector('input[name="od-method"]:checked').value === "100",
    notes: document.getElementById("od-notes").value.trim()
  });
  const items = cart.reduce((sum, i) => sum + i.qty, 0);
  const total = cart.reduce((sum, i) => sum + i.qty * i.price, 0);
  chip.textContent = `🛒 ${items} item${items > 1 ? "s" : ""} · KSh ${total}`;
  chip.classList.add("show");
  chip.animate([{ transform: "scale(1.2)" }, { transform: "scale(1)" }], { duration: 250 });
}

document.getElementById("order-form").addEventListener("input", updateTotal);
document.getElementById("qty-minus").addEventListener("click", () => {
  qtyInput.value = Math.max(1, Number(qtyInput.value) - 1);
  updateTotal();
});
document.getElementById("qty-plus").addEventListener("click", () => {
  qtyInput.value = Number(qtyInput.value) + 1;
  updateTotal();
});
dialog.addEventListener("close", () => { if (dialog.returnValue === "confirm") addToCart(); });
dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close("cancel"); });

loadBakery();