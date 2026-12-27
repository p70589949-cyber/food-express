
const express = require("express");
const router = express.Router();

const Cart = require("../models/cart");
const Food = require("../models/food");

// ADD FOOD TO CART
router.post("/add", async (req, res) => {
  try {
    const { userId, foodId, quantity } = req.body;

    if (!userId || !foodId || !quantity || Number(quantity) < 1) {
      return res.status(400).json({
        message: "Valid userId, foodId and quantity are required"
      });
    }

    const food = await Food.findById(foodId);

    if (!food) {
      return res.status(404).json({
        message: "Food not found"
      });
    }

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({
        userId,
        items: [{
          foodId,
          quantity: Number(quantity)
        }],
        totalPrice: food.price * Number(quantity)
      });
    } else {
      const existingItem = cart.items.find(
        item => item.foodId.toString() === foodId
      );

      if (existingItem) {
        existingItem.quantity += Number(quantity);
      } else {
        cart.items.push({
          foodId,
          quantity: Number(quantity)
        });
      }

      let total = 0;

      for (const item of cart.items) {
        const itemFood = await Food.findById(item.foodId);

        if (itemFood) {
          total += itemFood.price * item.quantity;
        }
      }

      cart.totalPrice = total;
    }

    await cart.save();

    const result = await Cart.findById(cart._id)
      .populate("userId")
      .populate("items.foodId");

    res.status(200).json({
      message: "Food added to cart successfully",
      cart: result
    });

  } catch (error) {
    console.log("CART ERROR:", error);

    res.status(500).json({
      message: error.message
    });
  }
});


// GET USER CART
router.get("/:userId", async (req, res) => {
  try {
    const cart = await Cart.findOne({
      userId: req.params.userId
    })
      .populate("userId")
      .populate("items.foodId");

    if (!cart) {
      return res.status(200).json({
        message: "Your cart is empty",
        cart: {
          items: [],
          totalPrice: 0
        }
      });
    }

    res.status(200).json({
      message: "Cart fetched successfully",
      cart
    });

  } catch (error) {
    console.log("GET CART ERROR:", error);

    res.status(500).json({
      message: error.message
    });
  }
});


// REMOVE FOOD FROM CART
router.delete("/remove", async (req, res) => {
  try {
    const { userId, foodId } = req.body;

    if (!userId || !foodId) {
      return res.status(400).json({
        message: "userId and foodId are required"
      });
    }

    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found"
      });
    }

    const itemIndex = cart.items.findIndex(
      item => item.foodId.toString() === foodId
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        message: "Food item not found in cart"
      });
    }

    cart.items.splice(itemIndex, 1);

    let total = 0;

    for (const item of cart.items) {
      const food = await Food.findById(item.foodId);

      if (food) {
        total += food.price * item.quantity;
      }
    }

    cart.totalPrice = total;

    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate("userId")
      .populate("items.foodId");

    res.status(200).json({
      message: "Food removed from cart successfully",
      cart: updatedCart
    });

  } catch (error) {
    console.log("REMOVE CART ERROR:", error);

    res.status(500).json({
      message: error.message
    });
  }
});


// UPDATE CART ITEM QUANTITY
router.put("/update", async (req, res) => {
  try {
    const { userId, foodId, quantity } = req.body;

    if (
      !userId ||
      !foodId ||
      quantity === undefined ||
      Number(quantity) < 1
    ) {
      return res.status(400).json({
        message: "Valid userId, foodId and quantity are required"
      });
    }

    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found"
      });
    }

    const item = cart.items.find(
      item => item.foodId.toString() === foodId
    );

    if (!item) {
      return res.status(404).json({
        message: "Food item not found in cart"
      });
    }

    item.quantity = Number(quantity);

    let total = 0;

    for (const cartItem of cart.items) {
      const food = await Food.findById(cartItem.foodId);

      if (food) {
        total += food.price * cartItem.quantity;
      }
    }

    cart.totalPrice = total;

    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate("userId")
      .populate("items.foodId");

    res.status(200).json({
      message: "Cart updated successfully",
      cart: updatedCart
    });

  } catch (error) {
    console.log("UPDATE CART ERROR:", error);

    res.status(500).json({
      message: error.message
    });
  }
});


// CLEAR USER CART AFTER ORDER
router.delete("/clear/:userId", async (req, res) => {
  try {
    const cart = await Cart.findOne({
      userId: req.params.userId
    });

    if (!cart) {
      return res.status(200).json({
        message: "Cart is already empty"
      });
    }

    cart.items = [];
    cart.totalPrice = 0;

    await cart.save();

    res.status(200).json({
      message: "Cart cleared successfully"
    });

  } catch (error) {
    console.log("CLEAR CART ERROR:", error);

    res.status(500).json({
      message: error.message
    });
  }
});

module.exports = router;
