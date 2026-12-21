
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

// Load environment variables
require("dotenv").config({
  path: path.join(__dirname, ".env")
});

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Import routes
const userRoutes = require("./routes/userroutes");
const foodRoutes = require("./routes/foodroutes");
const orderRoutes = require("./routes/orderroutes");
const cartRoutes = require("./routes/cartroutes");
const paymentRoutes = require("./routes/paymentroutes");
const adminRoutes = require("./routes/adminroutes");

// API routes
app.use("/api/users", userRoutes);
app.use("/api/foods", foodRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/admin", adminRoutes);

// Home route
app.get("/", (req, res) => {
  res.send("Online Food Delivery API is running");
});

// Server configuration
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

// Check MongoDB URI
if (!MONGO_URI) {
  console.error("MONGO_URI is missing from .env file");
  process.exit(1);
}

// Check JWT secret
if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing from .env file");
  process.exit(1);
}

// Connect to MongoDB Atlas
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");
    console.log("Database Name:", mongoose.connection.name);
    console.log("Connected Host:", mongoose.connection.host);

    // Start server
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
