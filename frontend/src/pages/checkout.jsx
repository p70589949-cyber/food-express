
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

function Checkout() {
  const navigate = useNavigate();

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [error, setError] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        setLoading(true);

        const token = localStorage.getItem("token");
        const user = JSON.parse(localStorage.getItem("user") || "null");
        const userId = user?._id || user?.id || user?.userId;

        if (!token || !userId) {
          setError("Please login to continue.");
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
        console.error("Error fetching cart:", err);
        setError(
          err.response?.data?.message || "Unable to load your cart."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  // Safely filter invalid cart entries.
  const validItems = (Array.isArray(cart?.items) ? cart.items : []).filter(
    (item) => {
      if (!item || !item.foodId) return false;

      if (typeof item.foodId !== "object") return false;

      if (!item.foodId._id) return false;

      const price = Number(item.foodId.price);
      const quantity = Number(item.quantity);

      return (
        Number.isFinite(price) &&
        price >= 0 &&
        Number.isFinite(quantity) &&
        quantity > 0
      );
    }
  );

  // Calculate total only from valid items.
  const totalAmount = validItems.reduce((total, item) => {
    return (
      total +
      Number(item.foodId.price) * Number(item.quantity)
    );
  }, 0);

  const placeOrder = async () => {
    try {
      setError("");
      setPlacingOrder(true);

      const token = localStorage.getItem("token");
      const user = JSON.parse(localStorage.getItem("user") || "null");
      const userId = user?._id || user?.id || user?.userId;

      if (!token || !userId) {
        setError("Please login again.");
        return;
      }

      if (validItems.length === 0) {
        setError("Your cart has no valid food items.");
        return;
      }

      if (!address.trim()) {
        setError("Please enter your delivery address.");
        return;
      }

      const orderItems = validItems.map((item) => ({
        foodId: item.foodId._id,
        quantity: Number(item.quantity),
      }));

      const response = await axios.post(
        `${API_URL}/api/orders`,
        {
          userId,
          items: orderItems,
          totalAmount,
          address,
          paymentMethod,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      localStorage.setItem(
        "lastOrder",
        JSON.stringify(response.data)
      );

      navigate("/orderconfirmation");
    } catch (err) {
      console.error("Order error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to place your order. Please try again."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="checkout-container">
        <h2>Loading checkout...</h2>
      </div>
    );
  }

  if (error && !cart) {
    return (
      <div className="checkout-container">
        <h1>Checkout</h1>
        <p style={{ color: "red" }}>{error}</p>
        <button onClick={() => navigate("/login")}>
          Login
        </button>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <h1>Checkout</h1>

      {validItems.length === 0 ? (
        <div>
          <h3>Your cart has no valid food items.</h3>
          <button onClick={() => navigate("/foods")}>
            Browse Food
          </button>
        </div>
      ) : (
        <>
          <h2>Order Summary</h2>

          <div className="checkout-items">
            {validItems.map((item) => (
              <div
                className="checkout-item"
                key={item.foodId._id}
              >
                <h3>{item.foodId.name}</h3>

                <p>Price: ₹{item.foodId.price}</p>

                <p>Quantity: {item.quantity}</p>

                <p>
                  Subtotal: ₹
                  {Number(item.foodId.price) *
                    Number(item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <h2>Total Amount: ₹{totalAmount}</h2>

          <hr />

          <h2>Delivery Details</h2>

          <label>Delivery Address</label>

          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter your complete delivery address"
            rows="4"
          />

          <h2>Payment Method</h2>

          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            <option value="Cash on Delivery">
              Cash on Delivery
            </option>

            <option value="Online Payment">
              Online Payment
            </option>
          </select>

          {error && (
            <p style={{ color: "red" }}>{error}</p>
          )}

          <button
            onClick={placeOrder}
            disabled={placingOrder}
          >
            {placingOrder ? "Placing Order..." : "Place Order"}
          </button>
        </>
      )}
    </div>
  );
}

export default Checkout;
