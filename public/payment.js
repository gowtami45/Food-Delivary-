document.addEventListener("DOMContentLoaded", function () {
    loadCartItems();
    setupPaymentMethods();

    document.getElementById("paymentForm").addEventListener("submit", async function (event) {
        event.preventDefault();

        let customerName = document.getElementById("name").value.trim();
        let address = document.getElementById("address").value.trim();
        let phone = document.getElementById("phone").value.trim();
        let selectedMethod = document.querySelector(".payment-method.selected");

        let cartItems = JSON.parse(localStorage.getItem("cart") || "[]");

        if (cartItems.length === 0) {
            alert("Your cart is empty. Please add items before proceeding.");
            return;
        }

        if (!customerName || !address || !phone) {
            alert("Please fill all details (Name, Address, Phone).");
            return;
        }

        if (!selectedMethod) {
            alert("Please select a payment method.");
            return;
        }

        let paymentMethod = selectedMethod.getAttribute("data-method");
        let paymentDetails = getPaymentDetails(paymentMethod);

        if (paymentMethod !== "cod" && !paymentDetails) {
            alert("Please fill out the payment details.");
            return;
        }

        let totalPrice = calculateTotalPrice(cartItems);
        let orderTime = new Date().toLocaleString();

        let orderData = {
            customerName,
            address,
            phone,
            items: cartItems,
            total: totalPrice,
            orderTime,
            paymentMethod,
            paymentDetails,
            paymentStatus: "Paid"
        };

        try {
            let response = await fetch("http://localhost:5000/store-order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(orderData)
            });

            if (!response.ok) {
                throw new Error("Failed to store order. Check backend logs.");
            }

            let result = await response.json();

            if (result.success) {
                alert("Payment successful! Redirecting to booking confirmation...");
                localStorage.setItem("orderDetails", JSON.stringify(orderData));
                localStorage.removeItem("cart");

                console.log("Redirecting...");
                setTimeout(() => { window.location.href = "bookingconfirmation.html"; }, 2000);
            } else {
                alert("Payment failed: " + result.error);
            }
        } catch (error) {
            console.error("Error processing payment:", error);
            alert("Error processing payment. Make sure the server is running.");
        }
    });
});

// Load Cart Items
function loadCartItems() {
    let cart = JSON.parse(localStorage.getItem("cart") || "[]");
    console.log("Cart Items Loaded:", cart);
}

// Setup Payment Methods
function setupPaymentMethods() {
    document.querySelectorAll(".payment-method").forEach(method => {
        method.addEventListener("click", function () {
            document.querySelectorAll(".payment-method").forEach(m => m.classList.remove("selected"));
            this.classList.add("selected");
            togglePaymentFields(this.getAttribute("data-method"));
        });
    });
}

// Toggle Payment Fields
function togglePaymentFields(method) {
    document.getElementById("cardDetails").style.display = method === "card" ? "block" : "none";
    document.getElementById("upiDetails").style.display = method === "upi" ? "block" : "none";
    document.getElementById("netBankingDetails").style.display = method === "netbanking" ? "block" : "none";
}

// Get Payment Details
function getPaymentDetails(method) {
    if (method === "card") {
        let cardNumber = document.getElementById("cardNumber").value.trim();
        let expiry = document.getElementById("expiry").value.trim();
        let cvv = document.getElementById("cvv").value.trim();
        return cardNumber && expiry && cvv ? { cardNumber, expiry, cvv } : null;
    }
    if (method === "upi") {
        let upi = document.getElementById("upi").value.trim();
        return upi ? { upi } : null;
    }
    if (method === "netbanking") {
        let bank = document.getElementById("bank").value;
        return bank ? { bank } : null;
    }
    return method === "cod" ? { cod: true } : null;
}

// Calculate Total Price
function calculateTotalPrice(cart) {
    return cart.reduce((total, item) => total + (item.price * (item.quantity || 1)), 0);
}
