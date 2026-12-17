const cart = [];
const cartCount = document.querySelector("#cartCount");
const cartTotal = document.querySelector("#cartTotal");
const cartItems = document.querySelector(".cart-items");
const cartPanel = document.querySelector(".cart-panel");
const overlay = document.querySelector(".overlay");

function renderCart() {
  cartCount.textContent = cart.length;
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  cartTotal.textContent = `$${total}`;

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="empty-cart">Your bag is empty.</p>';
    return;
  }

  cartItems.innerHTML = cart.map((item) => `
    <div class="cart-item">
      <div>
        <strong>${item.name}</strong>
        <br><span>1 × $${item.price}</span>
      </div>
      <strong>$${item.price}</strong>
    </div>
  `).join("");
}

function openCart() {
  cartPanel.classList.add("open");
  overlay.classList.add("open");
  cartPanel.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartPanel.classList.remove("open");
  overlay.classList.remove("open");
  cartPanel.setAttribute("aria-hidden", "true");
}

document.querySelectorAll(".add-button").forEach((button) => {
  button.addEventListener("click", () => {
    cart.push({
      name: button.dataset.name,
      price: Number(button.dataset.price),
    });
    renderCart();
    openCart();
  });
});

document.querySelector(".cart-button").addEventListener("click", openCart);
document.querySelector(".cart-close").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

document.querySelectorAll(".favorite").forEach((button) => {
  button.addEventListener("click", () => {
    button.classList.toggle("selected");
    button.textContent = button.classList.contains("selected") ? "♥" : "♡";
  });
});

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".filter.active").classList.remove("active");
    button.classList.add("active");
    const filter = button.dataset.filter;

    document.querySelectorAll(".product").forEach((product) => {
      product.classList.toggle("hidden", filter !== "all" && product.dataset.category !== filter);
    });
  });
});

document.querySelector(".checkout-button").addEventListener("click", () => {
  if (cart.length === 0) return;
  alert("Thank you for choosing Ranking Luxury Cloth. Online checkout can be connected to your payment provider.");
});
