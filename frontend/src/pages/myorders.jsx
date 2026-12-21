import { useEffect, useState } from "react";
import axios from "axios";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const token = localStorage.getItem("token");
        const user = JSON.parse(
          localStorage.getItem("user")
        );

        if (!token || !user) {
          setError("Please login first.");
          setLoading(false);
          return;
        }

        const userId =
          user._id || user.id || user.userId;

        if (!userId) {
          setError(
            "User ID not found. Please login again."
          );
          setLoading(false);
          return;
        }

        const response = await axios.get(
          `http://localhost:5000/api/orders/user/${userId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setOrders(response.data.orders || []);
        setError("");
      } catch (err) {
        console.error(err);

        setError(
          err.response?.data?.message ||
            "Unable to load orders."
        );
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: "30px" }}>
        <h2>Loading orders...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "30px" }}>
        <h1>📦 My Orders</h1>

        <p style={{ color: "red" }}>
          {error}
        </p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div style={{ padding: "30px" }}>
        <h1>📦 My Orders</h1>

        <p>You have not placed any orders yet.</p>
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "30px",
        maxWidth: "900px",
        margin: "0 auto",
      }}
    >
      <h1>📦 My Orders</h1>

      {orders.map((order) => (
        <div
          key={order._id}
          style={{
            border: "1px solid #ddd",
            borderRadius: "10px",
            padding: "20px",
            marginBottom: "20px",
          }}
        >
          <h2>
            Order ID: {order._id}
          </h2>

          <p>
            <strong>Status:</strong>{" "}
            {order.status}
          </p>

          <p>
            <strong>Total Amount:</strong> ₹
            {order.totalAmount}
          </p>

          <p>
            <strong>Payment Method:</strong>{" "}
            {order.paymentMethod}
          </p>

          <p>
            <strong>Delivery Address:</strong>{" "}
            {order.address}
          </p>

          <h3>Items</h3>

          {order.items &&
            order.items.map((item, index) => (
              <div
                key={index}
                style={{
                  borderTop:
                    "1px solid #eee",
                  padding: "10px 0",
                }}
              >
                <p>
                  <strong>
                    {item.foodId?.name ||
                      "Food Item"}
                  </strong>
                </p>

                <p>
                  Quantity: {item.quantity}
                </p>

                {item.foodId?.price && (
                  <p>
                    Price: ₹
                    {item.foodId.price}
                  </p>
                )}
              </div>
            ))}
        </div>
      ))}
    </div>
  );
}

export default MyOrders;