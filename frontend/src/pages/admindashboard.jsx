import { useState } from "react";
import "./admin.css";

const emptyFood = {
  name: "",
  description: "",
  price: "",
  category: "",
  image: "",
};

function AdminDashboard() {
  const [food, setFood] = useState(emptyFood);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleChange = (event) => {
    setFood((currentFood) => ({
      ...currentFood,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback(null);

    const token = localStorage.getItem("token");
    if (!token) {
      setFeedback({
        type: "error",
        message: "Your session has expired. Sign in before adding food.",
      });
      return;
    }

    const price = Number(food.price);
    if (!Number.isFinite(price) || price <= 0) {
      setFeedback({
        type: "error",
        message: "Enter a price greater than zero.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/foods/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: food.name.trim(),
          description: food.description.trim(),
          price,
          category: food.category.trim(),
          image: food.image.trim(),
        }),
      });

      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? await response.json()
        : {};

      if (!response.ok) {
        setFeedback({
          type: "error",
          message: data.message || `Could not add food (HTTP ${response.status}).`,
        });
        return;
      }

      setFood(emptyFood);
      setFeedback({
        type: "success",
        message: data.message || "Food added successfully.",
      });
    } catch (error) {
      console.error("Error adding food:", error);
      setFeedback({
        type: "error",
        message:
          error instanceof Error
            ? `Could not reach the backend: ${error.message}`
            : "Could not reach the backend. Check that it is running.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1>Food Express - Admin Dashboard</h1>
          <p>Add a food item to the menu.</p>
        </div>
      </div>

      <section className="admin-form-card" aria-labelledby="add-food-heading">
        <h2 id="add-food-heading">Add Food Item</h2>

        <form onSubmit={handleSubmit}>
          <div className="admin-form-grid">
            <label>
              Food name
              <input
                name="name"
                placeholder="e.g. Masala dosa"
                value={food.name}
                onChange={handleChange}
                required
                disabled={isSubmitting}
              />
            </label>

            <label>
              Price
              <input
                name="price"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                value={food.price}
                onChange={handleChange}
                required
                disabled={isSubmitting}
              />
            </label>

            <label>
              Category
              <select
                name="category"
                value={food.category}
                onChange={handleChange}
                required
                disabled={isSubmitting}
              >
                <option value="">Select category</option>
                <option value="South Indian">South Indian</option>
                <option value="North Indian">North Indian</option>
                <option value="Uttar Karnataka">Uttar Karnataka</option>
              </select>
            </label>

            <label>
              Image URL (optional)
              <input
                name="image"
                type="url"
                placeholder="https://example.com/food.jpg"
                value={food.image}
                onChange={handleChange}
                disabled={isSubmitting}
              />
            </label>

            <label>
              Description
              <textarea
                name="description"
                placeholder="Describe the food item"
                value={food.description}
                onChange={handleChange}
                required
                disabled={isSubmitting}
              />
            </label>
          </div>

          {feedback && (
            <p
              role={feedback.type === "error" ? "alert" : "status"}
              aria-live="polite"
            >
              {feedback.message}
            </p>
          )}

          <div className="admin-form-actions">
            <button
              type="submit"
              className="admin-primary-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Adding..." : "Add Food"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

export default AdminDashboard;
