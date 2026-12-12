const API_URL = "https://dummyjson.com/products?limit=30";

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortSelect = document.getElementById("sortSelect");
const statusMessage = document.getElementById("statusMessage");
const resultCount = document.getElementById("resultCount");

let allProducts = [];

async function fetchProducts() {

    statusMessage.textContent = "Loading products...";
    statusMessage.className = "";
    productGrid.replaceChildren();
    resultCount.textContent = "";

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        allProducts = data.products;

        if (!allProducts || allProducts.length === 0) {
            statusMessage.textContent = "No products available.";
            return;
        }

        statusMessage.textContent = "";

        loadCategories();

        displayProducts(allProducts);

    } catch (error) {

        statusMessage.textContent =
            "Unable to load products. Please check your internet connection and try again.";

        statusMessage.className = "error";

        const retryButton = document.createElement("button");
        retryButton.textContent = "Try Again";
        retryButton.addEventListener("click", fetchProducts);

        statusMessage.appendChild(retryButton);

        console.error("API Error:", error);
    }
}


function loadCategories() {

    const categories = [
        ...new Set(allProducts.map(product => product.category))
    ];

    categories.sort();

    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categoryFilter.appendChild(option);
    });
}


function displayProducts(products) {

    productGrid.replaceChildren();

    if (products.length === 0) {

        statusMessage.textContent = "No matching products found.";
        resultCount.textContent = "0 products found.";

        return;
    }

    statusMessage.textContent = "";

    resultCount.textContent =
        `Showing ${products.length} products`;

    products.forEach(product => {

        const card = document.createElement("div");
        card.className = "product-card";

        const image = document.createElement("img");
        image.src = product.thumbnail;
        image.alt = product.title;

        image.onerror = () => {
            image.alt = "Product image unavailable";
            image.removeAttribute("src");
        };
        const info = document.createElement("div");
        info.className = "product-info";
        const title = document.createElement("h3");
        title.textContent = product.title;

        const price = document.createElement("p");
        price.className = "price";
        const exchangeRate = 92.42;
        const priceInINR = product.price * exchangeRate;

price.textContent = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
}).format(priceInINR);

        const category = document.createElement("p");
        category.textContent = `Category: ${product.category}`;
        const brand = document.createElement("p");
        brand.textContent = `Brand: ${product.brand || "Not specified"}`;
        info.append(title, price, category, brand);
        card.append(image, info);
        productGrid.appendChild(card);
    });
}
function searchProducts() {

    const searchText = searchInput.value.toLowerCase().trim();

    const selectedCategory = categoryFilter.value;

    const sortValue = sortSelect.value;
    let filteredProducts = allProducts.filter(product => {

        const matchesSearch =
            product.title.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });
    if (sortValue === "az") {

        filteredProducts.sort((a, b) =>
            a.title.localeCompare(b.title)
        );
    }
    displayProducts(filteredProducts);
}
searchInput.addEventListener("input", searchProducts);
categoryFilter.addEventListener("change", searchProducts);
sortSelect.addEventListener("change", searchProducts);
fetchProducts();
