import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";

import Home from "./pages/home";
import Login from "./pages/login";
import Register from "./pages/register";
import Food from "./pages/food";
import Cart from "./pages/cart";
import Checkout from "./pages/checkout";

import MyOrders from "./pages/myorders";

import Admin from "./pages/admin";
import AdminOrders from "./pages/adminorders";

import OrderConfirmation from "./pages/orderconfirmation";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>

        {/* Home */}
        <Route path="/" element={<Home />} />

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Food */}
        <Route path="/menu" element={<Food />} />
        <Route path="/foods" element={<Food />} />

        {/* Cart */}
        <Route path="/cart" element={<Cart />} />

        {/* Checkout */}
        <Route path="/checkout" element={<Checkout />} />

        {/* My Orders */}
        <Route path="/orders" element={<MyOrders />} />

        {/* Order Confirmation */}
        <Route
          path="/order-confirmation"
          element={<OrderConfirmation />}
        />

        {/* Admin Dashboard */}
        <Route
          path="/admin"
          element={<Admin />}
        />

        {/* Admin Order Management */}
        <Route
          path="/admin/orders"
          element={<AdminOrders />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;