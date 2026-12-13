document.addEventListener("DOMContentLoaded", function () {
    const snowContainer = document.getElementById("snow-container");
    if (!snowContainer) return;

    function createSnowflakes() {
        for (let i = 0; i < 200; i++) {
            const snowflake = document.createElement("span");
            snowflake.classList.add("snowflake");
            snowflake.textContent = "❄";

            snowflake.style.left = Math.random() * 100 + "%";
            snowflake.style.animationDuration = (Math.random() * 3 + 3) + "s";
            snowflake.style.animationDelay = -(Math.random() * 5) + "s";
            snowflake.style.fontSize = (Math.random() * 10 + 12) + "px";

            snowContainer.appendChild(snowflake);
        }
    }

    createSnowflakes();
});
document.addEventListener("DOMContentLoaded", function () {
    const daysEl = document.getElementById("cd-days");
    const hoursEl = document.getElementById("cd-hours");
    const minsEl = document.getElementById("cd-mins");
    const secsEl = document.getElementById("cd-secs");
    const statusEl = document.getElementById("countdown-status");

    // Exit safely if we are on another page (like Order.html)
    if (!daysEl) return;

    function updateChristmasCountdown() {
        const now = new Date();
        const currentYear = now.getFullYear();

        // Check if today is December 25
        if (now.getMonth() === 11 && now.getDate() === 25) {
            statusEl.textContent = "🎄 Merry Christmas from Kahawa Culture! ☕";
            daysEl.textContent = "00";
            hoursEl.textContent = "00";
            minsEl.textContent = "00";
            secsEl.textContent = "00";
            return;
        }

        // Target Dec 25 of this year, or next year if Dec 25 has already passed
        let christmas = new Date(currentYear, 11, 25, 0, 0, 0);
        if (now > christmas) {
            christmas = new Date(currentYear + 1, 11, 25, 0, 0, 0);
        }

        const diff = christmas - now;

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const mins = Math.floor((diff / (1000 * 60)) % 60);
        const secs = Math.floor((diff / 1000) % 60);

        // padStart(2, "0") keeps single digits formatted like 09 instead of 9
        daysEl.textContent = String(days).padStart(2, "0");
        hoursEl.textContent = String(hours).padStart(2, "0");
        minsEl.textContent = String(mins).padStart(2, "0");
        secsEl.textContent = String(secs).padStart(2, "0");
    }

    // Run immediately so there's no 1-second delay on page load, then every second
    updateChristmasCountdown();
    setInterval(updateChristmasCountdown, 1000);
});

/* ===== NAV: hamburger + dark mode toggle ===== */
(() => {
  const root = document.documentElement;
  const nav = document.querySelector("nav");
  if (!nav) return;

  // Hamburger
  const burger = nav.querySelector(".nav-toggle");
  if (burger) {
    const setOpen = open => {
      nav.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", open);
      burger.textContent = open ? "✕" : "☰";
    };
    burger.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
    nav.querySelectorAll("ul a").forEach(a =>
      a.addEventListener("click", () => setOpen(false)));
  }

  // Dark mode toggle
  const moon = document.getElementById("theme-toggle");
  const saved = localStorage.getItem("theme");
  if (saved) root.dataset.theme = saved;
  const sync = () => {
    if (moon) moon.textContent = root.dataset.theme === "dark" ? "☀️" : "🌙";
  };
  sync();
  if (moon) moon.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", root.dataset.theme);
    sync();
  });
})();

(() => {
  const root = document.documentElement;
  const btn = document.getElementById("theme-toggle");

  const saved = localStorage.getItem("theme");
  if (saved) root.dataset.theme = saved;

  const sync = () => {
    if (btn) btn.textContent = root.dataset.theme === "dark" ? "☀️" : "🌙";
  };
  sync();

  if (btn) btn.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", root.dataset.theme);
    sync();
  });
})();