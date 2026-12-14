(() => {
  const categories = [
    { name: "Kenyan Bites", line: "Spiced street classics made fresh to order." },
    { name: "Light Meals", line: "Warm sandwiches, wraps, and café plates." },
    { name: "Sharing Platters", line: "Generous boards built for the whole table." }
  ];

  const dialog = document.getElementById("app-order-dialog");
  const qtyInput = document.getElementById("app-od-qty");
  if (!dialog) return;

  let current = null;
  const slug = text => "app-" + text.toLowerCase().replace(/[^a-z]+/g, "-");

  const soldOut = (() => {
    try { return JSON.parse(localStorage.getItem("kc_soldout")) || []; } catch { return []; }
  })();

  const reveal = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        reveal.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });

  async function loadAppetizers() {
    const content = document.getElementById("appetizer-content");
    const chips = document.getElementById("appetizer-chips");
    try {
      const res = await fetch("appetizers.json");
      const data = await res.json();

      categories.forEach(cat => {
        const items = data.appetizers.filter(i => i.category === cat.name);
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
          if (soldOut.includes(item.name)) tile.classList.add("sold-out");
          tile.tabIndex = 0;
          tile.setAttribute("role", "button");
          tile.style.setProperty("--d", (index % 4) * 0.1 + "s");
          tile.innerHTML = `
            <div class="tile-img">
              ${cat.name === "Kenyan Bites" ? '<span class="badge">House Special</span>' : ""}
              <img src="${item.image}" alt="${item.name}" loading="lazy">
              <span class="price-tag">KSh ${item.price}</span>
            </div>
            <div class="tile-body">
              <h4>${item.name}</h4>
              <p>${item.desc}</p>
              <span class="tile-cta">Order now</span>
            </div>`;
          if (!soldOut.includes(item.name)) {
            tile.addEventListener("click", () => openOrder(item));
            tile.addEventListener("keydown", e => { if (e.key === "Enter") openOrder(item); });
          }
          grid.appendChild(tile);
          reveal.observe(tile);
        });

        block.appendChild(grid);
        content.appendChild(block);
      });
    } catch (err) {
      content.textContent = "Could not load the appetizers menu. Run the site with Live Server.";
      console.error(err);
    }
  }

  function openOrder(item) {
    current = item;
    dialog.returnValue = "";
    document.getElementById("app-od-img").src = item.image;
    document.getElementById("app-od-img").alt = item.name;
    document.getElementById("app-od-name").textContent = item.name;
    document.getElementById("app-od-desc").textContent = item.desc;
    document.getElementById("app-od-allergens").textContent =
      (item.allergens || []).join(", ") || "None listed";
    qtyInput.value = 1;
    document.getElementById("app-od-notes").value = "";
    updateTotal();
    dialog.showModal();
  }

  function updateTotal() {
    const qty = Number(qtyInput.value) || 1;
    document.getElementById("app-od-total").textContent = current.price * qty;
  }

  function addToCart() {
    KC.addToCart({
      name: current.name,
      price: current.price,
      qty: Number(qtyInput.value) || 1,
      notes: document.getElementById("app-od-notes").value.trim()
    });
  }

  document.getElementById("app-order-form").addEventListener("input", updateTotal);
  document.getElementById("app-qty-minus").addEventListener("click", () => {
    qtyInput.value = Math.max(1, Number(qtyInput.value) - 1);
    updateTotal();
  });
  document.getElementById("app-qty-plus").addEventListener("click", () => {
    qtyInput.value = Number(qtyInput.value) + 1;
    updateTotal();
  });
  dialog.addEventListener("close", () => { if (dialog.returnValue === "confirm") addToCart(); });
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close("cancel"); });

  loadAppetizers();
})();