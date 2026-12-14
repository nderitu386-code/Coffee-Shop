
const coffeeContent = document.getElementById("coffee-content");

const coffeeItems = [
    {
        name: "Espresso",
        price: 180,
        category: "Classic Coffee",
        description: "A rich, concentrated shot of freshly brewed coffee with a bold aroma.",
        image: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=600"
    },
    {
        name: "Americano",
        price: 220,
        category: "Classic Coffee",
        description: "Smooth espresso balanced with hot water for a lighter coffee experience.",
        image: "https://images.unsplash.com/photo-1551030173-122aabc4489c?w=600"
    },
    {
        name: "Cappuccino",
        price: 280,
        category: "Classic Coffee",
        description: "A beautiful blend of espresso, steamed milk and creamy foam.",
        image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=600"
    },
    {
        name: "Cafe Latte",
        price: 300,
        category: "Classic Coffee",
        description: "Silky steamed milk meets espresso for a smooth and comforting cup.",
        image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600"
    },
    {
        name: "Mocha",
        price: 350,
        category: "Specialty Coffee",
        description: "Espresso, chocolate and milk come together in a delicious treat.",
        image: "https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?w=600"
    },
    {
        name: "Caramel Latte",
        price: 380,
        category: "Specialty Coffee",
        description: "A creamy latte finished with sweet, buttery caramel.",
        image: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?w=600"
    },
    {
        name: "Iced Coffee",
        price: 300,
        category: "Iced Coffee",
        description: "Chilled coffee served over ice for a refreshing pick-me-up.",
        image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=600"
    },
    {
        name: "Cold Brew",
        price: 350,
        category: "Iced Coffee",
        description: "Slow-steeped coffee with a naturally smooth and mellow flavour.",
        image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600"
    },
    {
        name: "Vanilla Latte",
        price: 350,
        category: "Specialty Coffee",
        description: "Espresso and steamed milk delicately sweetened with vanilla.",
        image: "https://images.unsplash.com/photo-1534778101976-62847782c213?w=600"
    },
    {
        name: "Hot Chocolate",
        price: 280,
        category: "Other Drinks",
        description: "Rich chocolate blended with warm milk for a cosy treat.",
        image: "https://images.unsplash.com/photo-1542990253-0b8be5c7e8f5?w=600"
    },
    {
        name: "Kenyan Chai",
        price: 150,
        category: "Other Drinks",
        description: "Traditional Kenyan tea brewed with milk and warming spices.",
        image: "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=600"
    },
    {
        name: "Iced Tea",
        price: 220,
        category: "Other Drinks",
        description: "A refreshing chilled tea served over ice.",
        image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600"
    }
];

coffeeContent.innerHTML = coffeeItems.map(item => `
    <article class="tile visible">
        <div class="coffee-photo">
            <img src="${item.image}" alt="${item.name}" loading="lazy">
            <span class="price-tag">KSh ${item.price}</span>
        </div>

        <div class="tile-body">
            <h4>${item.name}</h4>
            <p>${item.description}</p>
            <span class="tile-cta">Order now</span>
        </div>
    </article>
`).join("");

// Keep the existing order popup functionality
coffeeContent.querySelectorAll(".tile").forEach((tile, index) => {
    tile.addEventListener("click", () => {
        if (typeof openOrder === "function") {
            openOrder(coffeeItems[index]);
        }
    });
});

