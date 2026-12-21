import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="home">
      <div className="hero">
        <h1>🍴 Welcome to Online Food Delivery</h1>

        <p>
          Order your favourite food online quickly and easily.
        </p>

        <Link to="/foods" className="main-btn">
          View Food Menu
        </Link>
      </div>

      <div className="features">
        <div>
          <h2>🍕 Delicious Food</h2>
          <p>Fresh and tasty food for everyone.</p>
        </div>

        <div>
          <h2>🚚 Fast Delivery</h2>
          <p>Get your food delivered to your doorstep.</p>
        </div>

        <div>
          <h2>💳 Easy Payment</h2>
          <p>Choose your preferred payment method.</p>
        </div>
      </div>
    </div>
  );
}

export default Home;