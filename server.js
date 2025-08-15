const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

// MongoDB Connection
const mongoURI = "mongodb+srv://rajudavid265:fooddb@cluster0.ackuo.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.error("MongoDB Connection Error:", err));

// Cart Schema
const cartSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    price: { type: Number, required: true },
    quantity: { type: Number, default: 1 }
});
const CartItem = mongoose.model("CartItem", cartSchema);

// ✅ Order Schema
const orderSchema = new mongoose.Schema({
    customerName: { type: String, required: true },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    items: { type: Array, required: true },
    total: { type: Number, required: true },
    paymentMethod: { type: String, required: true },
    paymentStatus: { type: String, default: "Pending" },
    createdAt: { type: Date, default: Date.now }
});

const Order = mongoose.model("Order", orderSchema);

// Add to Cart API (Handles Duplicate Items Properly)
app.post("/add-to-cart", async (req, res) => {
    const { name, price } = req.body;

    if (!name || !price) {
        return res.status(400).json({ message: "Name and price are required" });
    }

    try {
        let item = await CartItem.findOne({ name: new RegExp("^" + name + "$", "i") }); // Case-insensitive match

        if (item) {
            item.quantity += 1;
            await item.save();
        } else {
            item = new CartItem({ name, price });
            await item.save();
        }

        res.json({ message: "Item added to cart successfully", item });
    } catch (error) {
        res.status(500).json({ message: "Error adding to cart", error: error.message });
    }
});

// Get Cart Items API
app.get("/cart-items", async (req, res) => {
    try {
        const cartItems = await CartItem.find();
        res.json(cartItems);
    } catch (error) {
        res.status(500).json({ message: "Error fetching cart items", error: error.message });
    }
});

// Clear Cart API
app.delete("/clear-cart", async (req, res) => {
    try {
        const result = await CartItem.deleteMany({});
        if (result.deletedCount === 0) {
            return res.status(200).json({ message: "Cart is already empty" });
        }
        res.json({ message: "Cart cleared successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error clearing cart", error: error.message });
    }
});

// Remove Single Item from Cart API
app.delete("/remove-item/:id", async (req, res) => {
    try {
        await CartItem.findByIdAndDelete(req.params.id);
        res.json({ message: "Item removed successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error removing item", error });
    }
});


// Decrease Item Quantity or Remove from Cart
app.put("/decrease-item/:id", async (req, res) => {
    try {
        const item = await CartItem.findById(req.params.id);

        if (item) {
            if (item.quantity > 1) {
                item.quantity -= 1;
                await item.save();
                res.json({ message: "Item quantity decreased!" });
            } else {
                await CartItem.findByIdAndDelete(req.params.id);
                res.json({ message: "Item removed from cart!", deleted: true });
            }
        } else {
            res.status(404).json({ message: "Item not found!" });
        }
    } catch (error) {
        res.status(500).json({ message: "Error updating cart!", error });
    }
});


app.post("/store-order", async (req, res) => {
    try {
        const { customerName, address, phone, items, total, paymentMethod } = req.body;
        const newOrder = new Order({ customerName, address, phone, items, total, paymentMethod, paymentStatus: "Paid" });
        await newOrder.save();
        res.json({ success: true, message: "Order stored successfully" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ✅ Get Orders Route
app.get("/get-orders", async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});



app.listen(5000, () => console.log("Server running on port 5000"));