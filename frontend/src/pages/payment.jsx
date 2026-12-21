import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Payment() {
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");

  const lastOrder = JSON.parse(localStorage.getItem("lastOrder"));

  const handlePayment = () => {
    if (!lastOrder) {
      alert("No order found. Please place an order first.");
      navigate("/checkout");
      return;
    }

    // Save selected payment method
    const updatedOrder = {
      ...lastOrder,
      paymentMethod: paymentMethod,
    };

    localStorage.setItem("lastOrder", JSON.stringify(updatedOrder));

    alert("Payment method selected successfully!");

    navigate("/order-confirmation");
  };

  if (!lastOrder) {
    return (
      <div style={{ padding: "30px" }}>
        <h2>Payment</h2>
        <p>No order found.</p>

        <button onClick={() => navigate("/checkout")}>
          Go to Checkout
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "40px auto",
        padding: "25px",
        border: "1px solid #ddd",
        borderRadius: "10px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
      }}
    >
      <h2>💳 Payment</h2>

      <hr />

      <h3>Order Summary</h3>

      <p>
        <strong>Total Amount:</strong> ₹{lastOrder.totalAmount}
      </p>

      <p>
        <strong>Delivery Address:</strong>
        <br />
        {lastOrder.address}
      </p>

      <hr />

      <h3>Select Payment Method</h3>

      <div style={{ marginBottom: "15px" }}>
        <label>
          <input
            type="radio"
            value="Cash on Delivery"
            checked={paymentMethod === "Cash on Delivery"}
            onChange={(e) => setPaymentMethod(e.target.value)}
          />
          {" "}Cash on Delivery
        </label>
      </div>

      <div style={{ marginBottom: "15px" }}>
        <label>
          <input
            type="radio"
            value="Online Payment"
            checked={paymentMethod === "Online Payment"}
            onChange={(e) => setPaymentMethod(e.target.value)}
          />
          {" "}Online Payment
        </label>
      </div>

      {paymentMethod === "Online Payment" && (
        <div
          style={{
            padding: "15px",
            marginTop: "10px",
            marginBottom: "20px",
            backgroundColor: "#f5f5f5",
            borderRadius: "8px",
          }}
        >
          <p>
            Online payment gateway integration can be added in the future.
          </p>

          <p>
            For this project demonstration, selecting Online Payment will
            continue with the order confirmation.
          </p>
        </div>
      )}

      <button
        onClick={handlePayment}
        style={{
          width: "100%",
          padding: "12px",
          backgroundColor: "#28a745",
          color: "white",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "16px",
        }}
      >
        Confirm Payment Method
      </button>
    </div>
  );
}

export default Payment;