document.addEventListener("DOMContentLoaded", function () {
    let orderDetails = JSON.parse(localStorage.getItem("orderDetails"));

    if (!orderDetails) {
        document.querySelector(".confirmation-container").innerHTML = "<h2>No order found.</h2>";
        return;
    }

    document.getElementById("customerName").textContent = orderDetails.customerName;
    document.getElementById("totalPrice").textContent = orderDetails.total;
    document.getElementById("orderTime").textContent = orderDetails.orderTime;

    let orderedItemsList = document.getElementById("orderedItems");
    orderedItemsList.innerHTML = ""; // Clear any existing content

    orderDetails.items.forEach(item => {
        let li = document.createElement("li");
        li.textContent = `${item.name} - ₹${item.price} x ${item.quantity || 1}`;
        orderedItemsList.appendChild(li);
    });

    // Uncomment the next line if you want to clear order details after displaying
    // localStorage.removeItem("orderDetails");
});
