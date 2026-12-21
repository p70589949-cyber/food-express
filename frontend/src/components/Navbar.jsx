import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav
      style={{
        padding: "15px 25px",
        backgroundColor: "#222",
        color: "white",
        display: "flex",
        alignItems: "center",
        gap: "20px",
      }}
    >
      <h2 style={{ marginRight: "20px" }}>🍴 Food Delivery</h2>

      <Link to="/" style={{ color: "white" }}>
        Home
      </Link>

      <Link to="/menu" style={{ color: "white" }}>
        Menu
      </Link>

      <Link to="/cart" style={{ color: "white" }}>
        Cart
      </Link>

      <Link to="/orders" style={{ color: "white" }}>
        My Orders
      </Link>

      {token ? (
        <button onClick={handleLogout}>
          Logout
        </button>
      ) : (
        <>
          <Link to="/login" style={{ color: "white" }}>
            Login
          </Link>

          <Link to="/register" style={{ color: "white" }}>
            Register
          </Link>
        </>
      )}
    </nav>
  );
}

export default Navbar;