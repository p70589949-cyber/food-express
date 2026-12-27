
import { useNavigate } from "react-router-dom";

function OrderConfirmation() {
  const navigate = useNavigate();

  let order = null;

  try {
    const savedOrder = localStorage.getItem("lastOrder");

    if (savedOrder) {
      const parsedOrder = JSON.parse(savedOrder);
      order = parsedOrder.order || parsedOrder;
    }
  } catch (error) {
    console.error("Error reading order:", error);
  }

  if (!order) {
    return (
      <div style={{ padding: "30px", textAlign: "center" }}>
        <h1>Order Confirmation</h1>
        <p>No order information found.</p>
        <button onClick={() => navigate("/menu")}>
          Back to Menu
        </button>
      </div>
    );
  }

  const items = order.items || order.orderItems || [];
  const total = order.totalAmount ?? order.totalPrice ?? 0;

  return (
    <div
      style={{
        padding: "30px",
        maxWidth: "800px",
        margin: "30px auto",
        background: "#fff",
        borderRadius: "12px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.1)",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <h1 style={{ color: "green" }}>
          🎉 Order Confirmed!
        </h1>
        <p>Your order has been placed successfully.</p>
      </div>

      <hr />

      <h2>Order Details</h2>

      {items.length > 0 ? (
        items.map((item, index) => {
          const food = item.foodId || item.food || item;

          return (
            <div
              key={item._id || index}
              style={{
                border: "1px solid #ddd",
                padding: "15px",
                marginBottom: "12px",
                borderRadius: "8px",
              }}
            >
              <h3>{food?.name || item.name || "Food Item"}</h3>
              <p>Quantity: {item.quantity || 1}</p>

              {food?.price != null && (
                <p>Price: ₹{food.price}</p>
              )}
            </div>
          );
        })
      ) : (
        <p>Order items are not available.</p>
      )}

      <h2>Total Amount: ₹{total}</h2>

      <p>
        <strong>Order Status:</strong>{" "}
        {order.status || "Pending"}
      </p>

      {order.address && (
        <p>
          <strong>Delivery Address:</strong> {order.address}
        </p>
      )}

      {order.paymentMethod && (
        <p>
          <strong>Payment Method:</strong> {order.paymentMethod}
        </p>
      )}

      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
        <button
          onClick={() => navigate("/orders")}
          style={{ padding: "12px 20px" }}
        >
          View My Orders
        </button>

        <button
          onClick={() => navigate("/menu")}
          style={{ padding: "12px 20px" }}
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}

export default OrderConfirmation;
