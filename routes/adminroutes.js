const express = require("express");
const router = express.Router();

const User = require("../models/user");
const Food = require("../models/food");
const Order = require("../models/order");
const authMiddleware = require("../middleware/auth");

router.get("/users", authMiddleware, async (req, res) => {
  try {
    const users = await User.find().select("-password");

    res.status(200).json({
      message: "All users fetched successfully",
      users
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

router.get("/foods", authMiddleware, async (req, res) => {
  try {
    const foods = await Food.find();

    res.status(200).json({
      message: "All food items fetched successfully",
      foods
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

router.post("/foods", authMiddleware, async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      image
    } = req.body;

    if (!name || !description || !price || !category) {
      return res.status(400).json({
        message: "Name, description, price and category are required"
      });
    }

    const food = new Food({
      name,
      description,
      price,
      category,
      image
    });

    const savedFood = await food.save();

    res.status(201).json({
      message: "Food added successfully",
      food: savedFood
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

router.put("/foods/:id", authMiddleware, async (req, res) => {
  try {
    const food = await Food.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!food) {
      return res.status(404).json({
        message: "Food not found"
      });
    }

    res.status(200).json({
      message: "Food updated successfully",
      food
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

router.delete("/foods/:id", authMiddleware, async (req, res) => {
  try {
    const food = await Food.findByIdAndDelete(req.params.id);

    if (!food) {
      return res.status(404).json({
        message: "Food not found"
      });
    }

    res.status(200).json({
      message: "Food deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

router.get("/orders", authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId")
      .populate("items.foodId")
      .sort({ createdAt: -1 });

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

router.put("/orders/:id/status", authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        message: "Status is required"
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      {
        new: true,
        runValidators: true
      }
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

module.exports = router;