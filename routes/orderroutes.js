const express = require("express");
const router = express.Router();
const Order = require("../models/order");

// CREATE ORDER
router.post("/", async (req, res) => {
  try {
    const {
      userId,
      items,
      totalAmount,
      address,
      paymentMethod
    } = req.body;

    if (!userId || !items || items.length === 0 || !totalAmount || !address || !paymentMethod) {
      return res.status(400).json({
        message: "All order fields are required"
      });
    }

    const order = new Order({
      userId,
      items,
      totalAmount,
      address,
      paymentMethod,
      status: "Pending"
    });

    const savedOrder = await order.save();

    res.status(201).json({
      message: "Order added successfully",
      order: savedOrder
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});


// GET ALL ORDERS
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId")
      .populate("items.foodId");

    res.status(200).json({
      message: "All orders fetched successfully",
      orders
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});


// GET USER ORDERS
router.get("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const orders = await Order.find({ userId })
      .populate("items.foodId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "User orders fetched successfully",
      orders
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});


// GET ORDER BY ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id)
      .populate("userId")
      .populate("items.foodId");

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    res.status(200).json({
      message: "Order fetched successfully",
      order
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});


// UPDATE ORDER STATUS
router.put("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        message: "Status is required"
      });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    res.status(200).json({
      message: "Order status updated successfully",
      order
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});


// DELETE / CANCEL ORDER
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findByIdAndUpdate(
      id,
      { status: "Cancelled" },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    res.status(200).json({
      message: "Order cancelled successfully",
      order
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});


module.exports = router;