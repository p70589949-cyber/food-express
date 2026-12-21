const express = require("express");
const router = express.Router();
const Payment = require("../models/payment");

// CREATE PAYMENT
router.post("/", async (req, res) => {
  try {
    const {
      orderId,
      userId,
      amount,
      paymentMethod,
      transactionId
    } = req.body;

    if (!orderId || !userId || !amount || !paymentMethod) {
      return res.status(400).json({
        message: "All payment fields are required"
      });
    }

    const payment = new Payment({
      orderId,
      userId,
      amount,
      paymentMethod,
      transactionId,
      paymentStatus:
        paymentMethod === "Cash on Delivery" ? "Pending" : "Paid"
    });

    const savedPayment = await payment.save();

    res.status(201).json({
      message: "Payment created successfully",
      payment: savedPayment
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});


// GET PAYMENT BY ORDER ID
router.get("/order/:orderId", async (req, res) => {
  try {
    const payment = await Payment.findOne({
      orderId: req.params.orderId
    })
      .populate("orderId")
      .populate("userId");

    if (!payment) {
      return res.status(404).json({
        message: "Payment not found"
      });
    }

    res.status(200).json({
      message: "Payment fetched successfully",
      payment
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});


// UPDATE PAYMENT STATUS
router.put("/:id/status", async (req, res) => {
  try {
    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      {
        paymentStatus: req.body.paymentStatus,
        transactionId: req.body.transactionId
      },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({
        message: "Payment not found"
      });
    }

    res.status(200).json({
      message: "Payment status updated successfully",
      payment
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

module.exports = router;