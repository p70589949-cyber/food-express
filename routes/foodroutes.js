const express = require("express");

const Food = require("../models/food");

const authMiddleware = require("../middleware/auth");

const router = express.Router();


// Add Food
router.post("/add", authMiddleware, async (req, res) => {
  try {
    const { name, description, price, category, image } = req.body;

    if (!name || !description || !price || !category) {
      return res.status(400).json({
        message: "All required fields are required"
      });
    }

    const food = new Food({
      name,
      description,
      price,
      category,
      image
    });

    await food.save();

    res.status(201).json({
      message: "Food added successfully",
      food: food
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});


// Get All Food
router.get("/", async (req, res) => {
  try {
    const foods = await Food.find();

    res.status(200).json({
      message: "Food items fetched successfully",
      foods: foods
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});


// Get Food by ID
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({
        message: "Food not found"
      });
    }

    res.status(200).json({
      message: "Food fetched successfully",
      food: food
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});


// Update Food
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { name, description, price, category, image } = req.body;

    const food = await Food.findByIdAndUpdate(
      req.params.id,
      {
        name,
        description,
        price,
        category,
        image
      },
      { new: true }
    );

    if (!food) {
      return res.status(404).json({
        message: "Food not found"
      });
    }

    res.status(200).json({
      message: "Food updated successfully",
      food: food
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});


// Delete Food
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const food = await Food.findByIdAndDelete(req.params.id);

    if (!food) {
      return res.status(404).json({
        message: "Food not found"
      });
    }

    res.status(200).json({
      message: "Food deleted successfully",
      food: food
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});


module.exports = router;