import { useEffect, useState } from "react";
import axios from "axios";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Please login first.");
          setLoading(false);
          return;
        }

        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/orders`,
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
  }, [refresh]);

  const updateStatus = async (orderId, status) => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please login first.");
        return;
      }

      await axios.put(
        `${import.meta.env.VITE_API_URL}/api/orders/${orderId}/status`,
        {
          status: status,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage(
        "Order status updated successfully!"
      );

      setError("");

      setRefresh((value) => value + 1);

      setTimeout(() => {
        setMessage("");
      }, 2000);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to update order status."
      );
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "30px" }}>
        <h2>Loading orders...</h2>
      </div>
    );
  }

  if (error && orders.length === 0) {
    return (
      <div style={{ padding: "30px" }}>
        <h1>⚙️ Admin Order Management</h1>

        <p style={{ color: "red" }}>
          {error}
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "30px",
        maxWidth: "1000px",
        margin: "0 auto",
      }}
    >
      <h1>⚙️ Admin Order Management</h1>

      {message && (
        <p style={{ color: "green" }}>
          {message}
        </p>
      )}

      {error && (
        <p style={{ color: "red" }}>
          {error}
        </p>
      )}

      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        orders.map((order) => (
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
                    borderTop: "1px solid #eee",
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

            <div style={{ marginTop: "20px" }}>
              <label>
                <strong>
                  Update Status:
                </strong>
              </label>

              <br />

              <select
                value={order.status}
                onChange={(e) =>
                  updateStatus(
                    order._id,
                    e.target.value
                  )
                }
                style={{
                  marginTop: "10px",
                  padding: "8px",
                  fontSize: "16px",
                }}
              >
                <option value="Pending">
                  Pending
                </option>

                <option value="Confirmed">
                  Confirmed
                </option>

                <option value="Preparing">
                  Preparing
                </option>

                <option value="Out for Delivery">
                  Out for Delivery
                </option>

                <option value="Delivered">
                  Delivered
                </option>

                <option value="Cancelled">
                  Cancelled
                </option>
              </select>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default AdminOrders;