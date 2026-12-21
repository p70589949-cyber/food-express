import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Checkout() {
  const navigate = useNavigate();

  const [cart, setCart] = useState(null);
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadCart = async () => {
      try {
        const token = localStorage.getItem("token");
        const user = JSON.parse(localStorage.getItem("user"));

        if (!token || !user) {
          navigate("/login");
          return;
        }

        const userId = user._id || user.id || user.userId;

        if (!userId) {
          setMessage("User ID not found. Please login again.");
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

        if (user.address) {
          setAddress(user.address);
        }
      } catch (error) {
        console.error(error);

        setMessage(
          error.response?.data?.message ||
            "Unable to load cart."
        );
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, [navigate]);

  const placeOrder = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");
      const user = JSON.parse(localStorage.getItem("user"));

      if (!token || !user) {
        navigate("/login");
        return;
      }

      const userId = user._id || user.id || user.userId;

      if (!userId) {
        setMessage("User ID not found. Please login again.");
        return;
      }

      if (!address.trim()) {
        setMessage("Please enter your delivery address.");
        return;
      }

      if (!cart || !cart.items || cart.items.length === 0) {
        setMessage("Your cart is empty.");
        return;
      }

      const totalAmount = cart.items.reduce(
        (total, item) =>
          total + item.foodId.price * item.quantity,
        0
      );

      const orderItems = cart.items.map((item) => ({
        foodId: item.foodId._id,
        quantity: item.quantity,
      }));

      const response = await axios.post(
        "http://localhost:5000/api/orders",
        {
          userId: userId,
          items: orderItems,
          totalAmount: totalAmount,
          address: address,
          paymentMethod: paymentMethod,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      localStorage.setItem(
        "lastOrder",
        JSON.stringify(response.data.order)
      );

      navigate("/order-confirmation");
    } catch (error) {
      console.error(error);

      setMessage(
        error.response?.data?.message ||
          "Unable to place order."
      );
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "30px" }}>
        <h2>Loading checkout...</h2>
      </div>
    );
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div style={{ padding: "30px" }}>
        <h1>Checkout</h1>
        <p>Your cart is empty.</p>
      </div>
    );
  }

  const totalAmount = cart.items.reduce(
    (total, item) =>
      total + item.foodId.price * item.quantity,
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
      <h1>🛍️ Checkout</h1>

      {message && (
        <p style={{ color: "red" }}>
          {message}
        </p>
      )}

      <h2>Order Summary</h2>

      {cart.items.map((item) => (
        <div
          key={item.foodId._id}
          style={{
            borderBottom: "1px solid #ddd",
            padding: "10px 0",
          }}
        >
          <strong>{item.foodId.name}</strong>

          <p>
            Quantity: {item.quantity}
          </p>

          <p>
            Price: ₹
            {item.foodId.price * item.quantity}
          </p>
        </div>
      ))}

      <h2>Total Amount: ₹{totalAmount}</h2>

      <form onSubmit={placeOrder}>
        <h2>Delivery Address</h2>

        <textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Enter your delivery address"
          rows="4"
          style={{
            width: "100%",
            maxWidth: "600px",
            padding: "10px",
          }}
          required
        />

        <h2>Payment Method</h2>

        <label>
          <input
            type="radio"
            value="Cash on Delivery"
            checked={
              paymentMethod === "Cash on Delivery"
            }
            onChange={(e) =>
              setPaymentMethod(e.target.value)
            }
          />
          Cash on Delivery
        </label>

        <br />

        <label>
          <input
            type="radio"
            value="Online Payment"
            checked={
              paymentMethod === "Online Payment"
            }
            onChange={(e) =>
              setPaymentMethod(e.target.value)
            }
          />
          Online Payment
        </label>

        <br />
        <br />

        <button type="submit">
          Place Order
        </button>
      </form>
    </div>
  );
}

export default Checkout;