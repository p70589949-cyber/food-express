import { useEffect, useState } from "react";
import axios from "axios";

function Cart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const loadCart = async () => {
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
          `http://localhost:5000/api/cart/${userId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setCart(response.data.cart || null);
        setError("");
      } catch (err) {
        console.error(err);

        setError(
          err.response?.data?.message ||
            "Unable to load cart."
        );
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, [refresh]);

  const updateQuantity = async (
    foodId,
    quantity
  ) => {
    if (quantity < 1) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const user = JSON.parse(
        localStorage.getItem("user")
      );

      if (!token || !user) {
        setError("Please login first.");
        return;
      }

      const userId =
        user._id || user.id || user.userId;

      if (!userId) {
        setError(
          "User ID not found. Please login again."
        );
        return;
      }

      await axios.put(
        "http://localhost:5000/api/cart/update",
        {
          userId: userId,
          foodId: foodId,
          quantity: quantity,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setRefresh((value) => value + 1);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to update cart."
      );
    }
  };

  const removeFromCart = async (foodId) => {
    try {
      const token = localStorage.getItem("token");
      const user = JSON.parse(
        localStorage.getItem("user")
      );

      if (!token || !user) {
        setError("Please login first.");
        return;
      }

      const userId =
        user._id || user.id || user.userId;

      if (!userId) {
        setError(
          "User ID not found. Please login again."
        );
        return;
      }

      await axios.delete(
        "http://localhost:5000/api/cart/remove",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          data: {
            userId: userId,
            foodId: foodId,
          },
        }
      );

      setRefresh((value) => value + 1);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to remove item."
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

  if (error) {
    return (
      <div style={{ padding: "30px" }}>
        <h1>🛒 My Cart</h1>

        <p style={{ color: "red" }}>
          {error}
        </p>
      </div>
    );
  }

  if (
    !cart ||
    !cart.items ||
    cart.items.length === 0
  ) {
    return (
      <div style={{ padding: "30px" }}>
        <h1>🛒 My Cart</h1>

        <p>Your cart is empty.</p>
      </div>
    );
  }

  const totalAmount = cart.items.reduce(
    (total, item) => {
      return (
        total +
        item.foodId.price * item.quantity
      );
    },
    0
  );

  return (
    <div
      style={{
        padding: "30px",
        maxWidth: "900px",
        margin: "0 auto",
      }}
    >
      <h1>🛒 My Cart</h1>

      {cart.items.map((item) => (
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

          <p>
            {item.foodId.description}
          </p>

          <p>
            <strong>Category:</strong>{" "}
            {item.foodId.category}
          </p>

          <p>
            <strong>Price:</strong> ₹
            {item.foodId.price}
          </p>

          <div style={{ margin: "15px 0" }}>
            <button
              onClick={() =>
                updateQuantity(
                  item.foodId._id,
                  item.quantity - 1
                )
              }
              disabled={item.quantity <= 1}
            >
              −
            </button>

            <span
              style={{
                margin: "0 15px",
                fontWeight: "bold",
              }}
            >
              {item.quantity}
            </span>

            <button
              onClick={() =>
                updateQuantity(
                  item.foodId._id,
                  item.quantity + 1
                )
              }
            >
              +
            </button>
          </div>

          <p>
            <strong>
              Item Total: ₹
              {item.foodId.price *
                item.quantity}
            </strong>
          </p>

          <button
            onClick={() =>
              removeFromCart(item.foodId._id)
            }
          >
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
        <h2>
          Total Amount: ₹{totalAmount}
        </h2>

        <button
          onClick={() => {
            window.location.href =
              "/checkout";
          }}
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}

export default Cart;