
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

function Checkout() {
  const navigate = useNavigate();

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState(
    "Cash on Delivery"
  );

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const userId = user?._id || user?.id || user?.userId;

  useEffect(() => {
    const loadCart = async () => {
      try {
        if (!token || !userId) {
          setError("Please login first.");
          setLoading(false);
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
      } catch (err) {
        console.error("CHECKOUT CART ERROR:", err);
        setError(
          err.response?.data?.message || "Unable to load cart."
        );
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, [token, userId]);

  const validItems = (
    Array.isArray(cart?.items) ? cart.items : []
  ).filter(
    (item) =>
      item?.foodId?._id &&
      Number(item.quantity) > 0 &&
      Number.isFinite(Number(item.foodId.price))
  );

  const totalAmount = validItems.reduce(
    (total, item) =>
      total +
      Number(item.foodId.price) * Number(item.quantity),
    0
  );

  const placeOrder = async () => {
    if (!token || !userId) {
      alert("Please login first.");
      navigate("/login");
      return;
    }

    if (validItems.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    if (!address.trim()) {
      alert("Please enter your delivery address.");
      return;
    }

    try {
      setPlacingOrder(true);
      setError("");

      const orderItems = validItems.map((item) => ({
        foodId: item.foodId._id,
        quantity: Number(item.quantity),
      }));

      // CREATE ORDER
      const orderResponse = await axios.post(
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

      const createdOrder = orderResponse.data.order;

      if (!createdOrder?._id) {
        throw new Error("Order ID was not received.");
      }

      // CREATE DEMO PAYMENT RECORD
      const paymentResponse = await axios.post(
        `${API_URL}/api/payments`,
        {
          orderId: createdOrder._id,
          userId,
          amount: totalAmount,
          paymentMethod,
          transactionId: null,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      localStorage.setItem(
        "lastOrder",
        JSON.stringify({
          ...orderResponse.data,
          payment: paymentResponse.data.payment,
        })
      );

      // CLEAR CART IN MONGODB
      await axios.delete(
        `${API_URL}/api/cart/clear/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Order placed successfully!");
      navigate("/orderconfirmation");
    } catch (err) {
      console.error(
        "PLACE ORDER ERROR:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to place order."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return <h2>Loading checkout...</h2>;
  }

  return (
    <div style={{ padding: "30px", maxWidth: "900px", margin: "auto" }}>
      <h1>Checkout</h1>

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      <h2>Order Summary</h2>

      {validItems.length === 0 ? (
        <p>Your cart is empty. Please add food first.</p>
      ) : (
        <>
          {validItems.map((item) => (
            <div key={item.foodId._id}>
              <p>
                {item.foodId.name} × {item.quantity}
                {" — "}₹
                {Number(item.foodId.price) *
                  Number(item.quantity)}
              </p>
            </div>
          ))}

          <h2>Total Amount: ₹{totalAmount}</h2>
        </>
      )}

      <h3>Delivery Address</h3>

      <textarea
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        placeholder="Enter your delivery address"
        rows="4"
        style={{ width: "100%", maxWidth: "400px" }}
      />

      <h3>Payment Method</h3>

      <select
        value={paymentMethod}
        onChange={(e) => setPaymentMethod(e.target.value)}
      >
        <option value="Cash on Delivery">
          Cash on Delivery
        </option>
        <option value="UPI">Demo UPI</option>
        <option value="Card">Demo Card</option>
      </select>

      <br />
      <br />

      <button
        onClick={placeOrder}
        disabled={placingOrder || validItems.length === 0}
      >
        {placingOrder ? "Placing Order..." : "Place Order"}
      </button>
    </div>
  );
}

export default Checkout;
