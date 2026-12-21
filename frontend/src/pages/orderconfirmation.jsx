import { useState } from "react";
import { useNavigate } from "react-router-dom";

function OrderConfirmation() {
  const navigate = useNavigate();

  const [order] = useState(() => {
    const savedOrder = localStorage.getItem("lastOrder");

    if (savedOrder) {
      return JSON.parse(savedOrder);
    }

    return null;
  });

  if (!order) {
    return (
      <div style={{ padding: "30px" }}>
        <h1>Order Confirmation</h1>

        <p>No order information found.</p>

        <button onClick={() => navigate("/menu")}>
          Back to Menu
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "30px",
        maxWidth: "800px",
        margin: "0 auto",
      }}
    >
      <h1>🎉 Order Confirmed!</h1>

      <p>Your order has been placed successfully.</p>

      <hr />

      <h2>Order Details</h2>

      {order.items &&
        order.items.map((item, index) => (
          <div
            key={index}
            style={{
              border: "1px solid #ddd",
              padding: "15px",
              marginBottom: "10px",
              borderRadius: "8px",
            }}
          >
            <h3>
              {item.foodId?.name ||
                item.name ||
                "Food Item"}
            </h3>

            <p>
              Quantity: {item.quantity}
            </p>

            {item.foodId?.price && (
              <p>
                Price: ₹{item.foodId.price}
              </p>
            )}

            {item.price && (
              <p>
                Price: ₹{item.price}
              </p>
            )}
          </div>
        ))}

      <h2>
        Total Amount: ₹
        {order.totalAmount || order.totalPrice || 0}
      </h2>

      <p>
        <strong>Order Status:</strong>{" "}
        {order.status || "Pending"}
      </p>

      {order.address && (
        <p>
          <strong>Delivery Address:</strong>{" "}
          {order.address}
        </p>
      )}

      {order.paymentMethod && (
        <p>
          <strong>Payment Method:</strong>{" "}
          {order.paymentMethod}
        </p>
      )}

      <br />

      <button
        onClick={() => navigate("/orders")}
        style={{
          marginRight: "10px",
          padding: "10px 20px",
        }}
      >
        View My Orders
      </button>

      <button
        onClick={() => navigate("/menu")}
        style={{
          padding: "10px 20px",
        }}
      >
        Continue Shopping
      </button>
    </div>
  );
}

export default OrderConfirmation;

  