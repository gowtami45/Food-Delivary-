document.addEventListener("DOMContentLoaded", () => {
    loadCartItems();
    document.getElementById("searchInput")?.addEventListener("keyup", debounce(searchFood, 300));
});

// ✅ Show Popup Message
function showPopup(message, isError = false) {
    let popup = document.createElement("div");
    popup.className = `popup-message ${isError ? "error" : "success"}`;
    popup.innerText = message;
    
    document.body.appendChild(popup);

    setTimeout(() => {
        popup.style.opacity = "1";
        popup.style.transform = "translateY(0)";
    }, 50);

    setTimeout(() => {
        popup.style.opacity = "0";
        popup.style.transform = "translateY(-20px)";
        setTimeout(() => popup.remove(), 500);
    }, 2000);
}

// ✅ Load Cart Items (Persistent Storage)
async function loadCartItems() {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    updateCartDisplay(cart);
}

// ✅ Update Cart Display
function updateCartDisplay(cartItems) {
    const cartList = document.getElementById("cart-items");
    const totalPriceElement = document.getElementById("total-price");

    if (!cartList || !totalPriceElement) return;

    cartList.innerHTML = "";
    let totalPrice = 0;

    cartItems.forEach((item, index) => {
        totalPrice += item.price * item.quantity;
        const li = document.createElement("li");
        li.classList.add("cart-item");
        li.innerHTML = `
            <span>${item.name} - ₹${item.price} x ${item.quantity}</span>
            <div class="cart-buttons">
                <button class="decrease-btn" onclick="updateQuantity(${index}, -1)">-</button>
                <span class="quantity">${item.quantity}</span>
                <button class="increase-btn" onclick="updateQuantity(${index}, 1)">+</button>
                <button class="remove-btn" onclick="removeItem(${index})">Remove</button>
            </div>
        `;
        cartList.appendChild(li);
    });

    totalPriceElement.innerText = totalPrice;
}

// ✅ Add to Cart
function addToCart(name, price) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    let existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ name, price, quantity: 1 });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    showPopup(`${name} added to cart!`);
    updateCartDisplay(cart);
}

// ✅ Update Quantity
function updateQuantity(index, change) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart[index]) {
        cart[index].quantity += change;
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    showPopup(change > 0 ? "Quantity increased!" : "Quantity decreased!");
    updateCartDisplay(cart);
}

// ✅ Remove Item
function removeItem(index) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart[index]) {
        showPopup(`${cart[index].name} removed!`);
        cart.splice(index, 1);
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartDisplay(cart);
}

// ✅ Clear Cart
function clearCart() {
    localStorage.removeItem("cart");
    showPopup("Cart cleared!");
    updateCartDisplay([]);
}

// ✅ Proceed to Payment (Store Order in Backend)
async function proceedToPayment() {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart.length === 0) {
        showPopup("Your cart is empty!", true);
        return;
    }

    const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    try {
        const response = await fetch("/store-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items: cart, total: totalAmount, paymentStatus: "Pending" })
        });

        if (!response.ok) throw new Error(`Server error: ${response.status}`);

        localStorage.removeItem("cart");
        showPopup("Order placed successfully!");
        window.location.href = "bookingconfirmation.html";
    } catch (error) {
        console.error("Error processing order:", error);
        showPopup("Error processing order!", true);
    }
}

// ✅ Debounce Function
function debounce(func, delay) {
    let timeout;
    return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), delay);
    };
}
