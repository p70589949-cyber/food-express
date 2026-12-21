
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Food.css";

const API_URL = import.meta.env.VITE_API_URL;

const foodImages = {
  dosa: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=700",
  idli: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=700",
  biryani: "https://commons.wikimedia.org/wiki/Special:FilePath/Chicken-biriyani.jpg",
  joladaRotti: "https://commons.wikimedia.org/wiki/Special:FilePath/Jolada_rotti.jpg",
  default: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=700"
};

function getFoodImage(food) {
  const name = (food.name || "").toLowerCase();

  if (name.includes("biryani") || name.includes("briyani")) {
    return {
      image: food.image || foodImages.biryani,
      fallback: foodImages.default
    };
  }

  if (
    name.includes("jolada") ||
    name.includes("jowar roti") ||
    name.includes("ennegayi")
  ) {
    return {
      image: food.image || foodImages.joladaRotti,
      fallback: foodImages.default
    };
  }

  if (name.includes("dosa")) {
    return {
      image: food.image || foodImages.dosa,
      fallback: foodImages.default
    };
  }

  if (name.includes("idli")) {
    return {
      image: food.image || foodImages.idli,
      fallback: foodImages.default
    };
  }

  return {
    image: food.image || foodImages.default,
    fallback: foodImages.default
  };
}

function Food() {
  const [foods, setFoods] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [addingFood, setAddingFood] = useState("");
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  // LOAD FOOD ITEMS
  useEffect(() => {
    const fetchFoods = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
          `${API_URL}/api/foods`,
          {
            headers: token
              ? { Authorization: `Bearer ${token}` }
              : {}
          }
        );

        const foodData = response.data.foods || response.data;

        setFoods(Array.isArray(foodData) ? foodData : []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load food items"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchFoods();
  }, []);

  // ADD FOOD TO CART
  const addToCart = async (food) => {
    try {
      setError("");
      setMessage("");

      const token = localStorage.getItem("token");
      const savedUser = localStorage.getItem("user");

      if (!token || !savedUser) {
        setError("Please login before adding food to cart.");
        navigate("/login");
        return;
      }

      const user = JSON.parse(savedUser);
      const userId = user._id || user.id || user.userId;

      if (!userId) {
        setError("User ID not found. Please login again.");
        return;
      }

      setAddingFood(food._id);

      await axios.post(
        `${API_URL}/api/cart/add`,
        {
          userId,
          foodId: food._id,
          quantity: 1
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage(`${food.name} added to cart successfully!`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to add food to cart."
      );
    } finally {
      setAddingFood("");
    }
  };

  // IMAGE LOADING
  const handleImageError = (event, fallback) => {
    const img = event.currentTarget;

    if (img.dataset.fallbackStage === "1") {
      img.dataset.fallbackStage = "2";
      img.src = foodImages.default;
    } else if (img.dataset.fallbackStage === "2") {
      img.style.display = "none";
    } else {
      img.dataset.fallbackStage = "1";
      img.src = fallback;
    }
  };

  if (loading) {
    return (
      <h2 className="food-loading">
        🍽️ Loading delicious food...
      </h2>
    );
  }

  return (
    <div className="food-page">
      <div className="food-heading">
        <h1>🍕 Welcome to Food Express</h1>
        <p>Delicious food is just one click away! 😋</p>
      </div>

      {error && (
        <p className="food-error">{error}</p>
      )}

      {message && (
        <p style={{ color: "green", fontWeight: "bold" }}>
          {message}
        </p>
      )}

      {foods.length === 0 && !error && (
        <p className="empty-food">
          No food items available.
        </p>
      )}

      <div className="food-container">
        {foods.map((food) => {
          const { image, fallback } = getFoodImage(food);

          const imageUrl = image.startsWith("http")
            ? image
            : `${API_URL}/${image.replace(/^\/+/, "")}`;

          return (
            <div key={food._id} className="food-card">
              <img
                src={imageUrl}
                alt={food.name}
                className="food-image"
                loading="lazy"
                onError={(event) =>
                  handleImageError(event, fallback)
                }
              />

              <div className="food-details">
                <h2>{food.name}</h2>

                <p className="food-description">
                  {food.description}
                </p>

                <h3>₹{food.price}</h3>

                <span className="food-category">
                  {food.category}
                </span>

                <button
                  className="add-to-cart-btn"
                  onClick={() => addToCart(food)}
                  disabled={addingFood === food._id}
                >
                  {addingFood === food._id
                    ? "Adding..."
                    : "🛒 Add to Cart"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <button
        onClick={() => navigate("/cart")}
        style={{
          margin: "25px",
          padding: "12px 25px",
          cursor: "pointer"
        }}
      >
        View My Cart 🛒
      </button>
    </div>
  );
}

export default Food;
