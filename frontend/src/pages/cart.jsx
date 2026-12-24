
import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

function Cart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const loadCart = async () => {
      try {
        setLoading(true);

        const token = localStorage.getItem("token");
        const user = JSON.parse(localStorage.getItem("user") || "null");

        if (!token || !user) {
          setError("Please login first.");
          return;
        }

        const userId = user._id || user.id || user.userId;

        if (!userId) {
          setError("User ID not found. Please login again.");
          return;
        }

        const response = await axios.get(
          `${API_URL}/api/cart/${userId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setCart(response.data.cart || null);
        setError("");
      } catch (err) {
        console.error("LOAD CART ERROR:", err);
        setError(
          err.response?.data?.message || "Unable to load cart."
        );
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, [refresh]);

  const getUserDetails = () => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const userId = user?._id || user?.id || user?.userId;

    return { token, userId };
  };

  const updateQuantity = async (foodId, quantity) => {
    if (quantity < 1) return;

    try {
      const { token, userId } = getUserDetails();

      if (!token || !userId) {
        setError("Please login again.");
        return;
      }

      await axios.put(
        `${API_URL}/api/cart/update`,
        { userId, foodId, quantity },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setRefresh((value) => value + 1);
    } catch (err) {
      console.error("UPDATE CART ERROR:", err);
      setError(
        err.response?.data?.message || "Unable to update cart."
      );
    }
  };

  const removeFromCart = async (foodId) => {
    try {
      const { token, userId } = getUserDetails();

      if (!token || !userId) {
        setError("Please login again.");
        return;
      }

      await axios.delete(
        `${API_URL}/api/cart/remove`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          data: { userId, foodId },
        }
      );

      setRefresh((value) => value + 1);
      setError("");
    } catch (err) {
      console.error("REMOVE CART ERROR:", err);
      setError(
        err.response?.data?.message || "Unable to remove item."
      );
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "30px" }}>
        <h2>Loading cart...</h2>
      </div>
    );
  }

  if (error && !cart) {
    return (
      <div style={{ padding: "30px" }}>
        <h1>🛒 My Cart</h1>
        <p style={{ color: "red" }}>{error}</p>
      </div>
    );
  }

  // Remove invalid entries safely.
  const validItems = (Array.isArray(cart?.items) ? cart.items : []).filter(
    (item) =>
      item &&
      item.foodId &&
      typeof item.foodId === "object" &&
      item.foodId._id &&
      Number.isFinite(Number(item.foodId.price)) &&
      Number(item.quantity) > 0
  );

  const totalAmount = validItems.reduce(
    (total, item) =>
      total +
      Number(item.foodId.price) * Number(item.quantity),
    0
  );

  if (validItems.length === 0) {
    return (
      <div style={{ padding: "30px", maxWidth: "900px", margin: "0 auto" }}>
        <h1>🛒 My Cart</h1>
        <p>Your cart is empty.</p>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <button onClick={() => (window.location.href = "/menu")}>
          Browse Food
        </button>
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
      <h1>🛒 My Cart</h1>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {validItems.map((item) => (
        <div
          key={item.foodId._id}
          style={{
            border: "1px solid #ddd",
            borderRadius: "10px",
            padding: "20px",
            marginBottom: "20px",
          }}
        >
          <h2>{item.foodId.name}</h2>

          <p>{item.foodId.description}</p>

          <p>
            <strong>Category:</strong> {item.foodId.category}
          </p>

          <p>
            <strong>Price:</strong> ₹{item.foodId.price}
          </p>

          <div style={{ margin: "15px 0" }}>
            <button
              onClick={() =>
                updateQuantity(item.foodId._id, Number(item.quantity) - 1)
              }
              disabled={Number(item.quantity) <= 1}
            >
              −
            </button>

            <span style={{ margin: "0 15px", fontWeight: "bold" }}>
              {item.quantity}
            </span>

            <button
              onClick={() =>
                updateQuantity(item.foodId._id, Number(item.quantity) + 1)
              }
            >
              +
            </button>
          </div>

          <p>
            <strong>
              Item Total: ₹
              {Number(item.foodId.price) * Number(item.quantity)}
            </strong>
          </p>

          <button onClick={() => removeFromCart(item.foodId._id)}>
            Remove
          </button>
        </div>
      ))}

      <div
        style={{
          borderTop: "2px solid #333",
          paddingTop: "20px",
          marginTop: "20px",
        }}
      >
        <h2>Total Amount: ₹{totalAmount}</h2>

        <button
          onClick={() => {
            window.location.href = "/checkout";
          }}
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}

export default Cart;
