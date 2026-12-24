
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./admin.css";

const API_URL = import.meta.env.VITE_API_URL;

const FALLBACK_IMAGE =
  "https://placehold.co/100x80?text=Food";

// Convert relative image paths into backend URLs
function getImageUrl(image) {
  if (!image || typeof image !== "string" || !image.trim()) {
    return FALLBACK_IMAGE;
  }

  const value = image.trim();

  if (/^(https?:\/\/|data:|blob:)/i.test(value)) {
    return value;
  }

  if (!API_URL) {
    return FALLBACK_IMAGE;
  }

  return `${API_URL.replace(/\/+$/, "")}/${value.replace(/^\/+/, "")}`;
}

function Admin() {
  const navigate = useNavigate();

  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [darkMode, setDarkMode] = useState(false);

  const [foods, setFoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);

  const [loadingFoods, setLoadingFoods] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingCustomers, setLoadingCustomers] = useState(false);
  const [savingFood, setSavingFood] = useState(false);

  const [showFoodForm, setShowFoodForm] = useState(false);
  const [editingFood, setEditingFood] = useState(null);

  const [foodForm, setFoodForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image: "",
  });

  const getToken = useCallback(
    () => localStorage.getItem("token"),
    []
  );

  const getAuthConfig = useCallback(
    () => ({
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    }),
    [getToken]
  );

  // LOAD FOODS
  const loadFoods = useCallback(async () => {
    try {
      setLoadingFoods(true);

      const response = await axios.get(
        `${API_URL}/api/foods`,
        getAuthConfig()
      );

      const data = response.data.foods || response.data;
      setFoods(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error loading foods:", error);
      alert(error.response?.data?.message || "Unable to load foods");
    } finally {
      setLoadingFoods(false);
    }
  }, [getAuthConfig]);

  // LOAD ORDERS
  const loadOrders = useCallback(async () => {
    try {
      setLoadingOrders(true);

      const response = await axios.get(
        `${API_URL}/api/orders`,
        getAuthConfig()
      );

      const data = response.data.orders || response.data;
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error loading orders:", error);
      alert(error.response?.data?.message || "Unable to load orders");
    } finally {
      setLoadingOrders(false);
    }
  }, [getAuthConfig]);

  // LOAD CUSTOMERS
  const loadCustomers = useCallback(async () => {
    try {
      setLoadingCustomers(true);

      const response = await axios.get(
        `${API_URL}/api/users`,
        getAuthConfig()
      );

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.users || [];

      setCustomers(data);
    } catch (error) {
      console.error("Error loading customers:", error);
      alert(error.response?.data?.message || "Unable to load customers");
    } finally {
      setLoadingCustomers(false);
    }
  }, [getAuthConfig]);

  // LOAD INITIAL DATA
  useEffect(() => {
    if (!getToken()) {
      navigate("/login");
      return;
    }

    let cancelled = false;

    const loadInitialData = async () => {
      try {
        const [foodsResponse, ordersResponse] = await Promise.all([
          axios.get(`${API_URL}/api/foods`, getAuthConfig()),
          axios.get(`${API_URL}/api/orders`, getAuthConfig()),
        ]);

        if (cancelled) return;

        const foodsData =
          foodsResponse.data.foods || foodsResponse.data;

        const ordersData =
          ordersResponse.data.orders || ordersResponse.data;

        setFoods(Array.isArray(foodsData) ? foodsData : []);
        setOrders(Array.isArray(ordersData) ? ordersData : []);
      } catch (error) {
        if (!cancelled) {
          console.error("Error loading admin dashboard:", error);
          alert(error.response?.data?.message || "Unable to load admin data");
        }
      } finally {
        if (!cancelled) {
          setLoadingFoods(false);
          setLoadingOrders(false);
        }
      }
    };

    loadInitialData();

    return () => {
      cancelled = true;
    };
  }, [getAuthConfig, getToken, navigate]);

  // FOOD FORM CHANGE
  const handleFoodChange = (e) => {
    setFoodForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  // RESET FORM
  const resetFoodForm = () => {
    setFoodForm({
      name: "",
      description: "",
      price: "",
      category: "",
      image: "",
    });

    setEditingFood(null);
    setShowFoodForm(false);
  };

  // ADD FOOD
  const handleAddFood = async (e) => {
    e.preventDefault();

    if (
      !foodForm.name.trim() ||
      !foodForm.description.trim() ||
      !foodForm.category.trim() ||
      Number(foodForm.price) <= 0
    ) {
      alert("Please enter valid food details.");
      return;
    }

    try {
      setSavingFood(true);

      await axios.post(
        `${API_URL}/api/foods/add`,
        {
          ...foodForm,
          price: Number(foodForm.price),
        },
        getAuthConfig()
      );

      alert("Food added successfully!");
      resetFoodForm();
      await loadFoods();
    } catch (error) {
      console.error("Error adding food:", error);
      alert(error.response?.data?.message || "Unable to add food");
    } finally {
      setSavingFood(false);
    }
  };

  // EDIT FOOD
  const handleEditFood = (food) => {
    setEditingFood(food);

    setFoodForm({
      name: food.name || "",
      description: food.description || "",
      price: food.price || "",
      category: food.category || "",
      image: food.image || "",
    });

    setShowFoodForm(true);
    setActiveMenu("foods");
  };

  // UPDATE FOOD
  const handleUpdateFood = async (e) => {
    e.preventDefault();

    if (!editingFood?._id) return;

    try {
      setSavingFood(true);

      await axios.put(
        `${API_URL}/api/foods/${editingFood._id}`,
        {
          ...foodForm,
          price: Number(foodForm.price),
        },
        getAuthConfig()
      );

      alert("Food updated successfully!");
      resetFoodForm();
      await loadFoods();
    } catch (error) {
      console.error("Error updating food:", error);
      alert(error.response?.data?.message || "Unable to update food");
    } finally {
      setSavingFood(false);
    }
  };

  // DELETE FOOD
  const handleDeleteFood = async (id) => {
    if (!window.confirm("Are you sure you want to delete this food?")) {
      return;
    }

    try {
      await axios.delete(
        `${API_URL}/api/foods/${id}`,
        getAuthConfig()
      );

      alert("Food deleted successfully!");
      await loadFoods();
    } catch (error) {
      console.error("Error deleting food:", error);
      alert(error.response?.data?.message || "Unable to delete food");
    }
  };

  // UPDATE ORDER STATUS
  const handleOrderStatus = async (orderId, status) => {
    try {
      await axios.put(
        `${API_URL}/api/orders/${orderId}`,
        { status },
        getAuthConfig()
      );

      alert("Order status updated!");
      await loadOrders();
    } catch (error) {
      console.error("Error updating order:", error);
      alert(error.response?.data?.message || "Unable to update order");
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // FOOD IMAGE COMPONENT
  const FoodImage = ({ src, name, preview = false }) => {
    const [imageSrc, setImageSrc] = useState(getImageUrl(src));

    useEffect(() => {
      setImageSrc(getImageUrl(src));
    }, [src]);

    return (
      <img
        className={preview ? "admin-food-preview" : "admin-food-image"}
        src={imageSrc}
        alt={name || "Food"}
        loading="lazy"
        onError={(e) => {
          if (e.currentTarget.src !== FALLBACK_IMAGE) {
            setImageSrc(FALLBACK_IMAGE);
          }
        }}
      />
    );
  };

  // DASHBOARD
  const renderDashboard = () => (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to Food Express Admin Panel.</p>
        </div>

        <button onClick={() => {
          loadFoods();
          loadOrders();
        }}>
          Refresh
        </button>
      </div>

      <div className="admin-stats">
        <div className="admin-stat-card">
          <h3>Total Foods</h3>
          <strong>{foods.length}</strong>
        </div>

        <div className="admin-stat-card">
          <h3>Total Orders</h3>
          <strong>{orders.length}</strong>
        </div>

        <div className="admin-stat-card">
          <h3>Pending Orders</h3>
          <strong>
            {orders.filter(order => order.status === "Pending").length}
          </strong>
        </div>

        <div className="admin-stat-card">
          <h3>Total Revenue</h3>
          <strong>
            ₹{orders
              .filter(order => order.status !== "Cancelled")
              .reduce((total, order) =>
                total + Number(order.totalAmount || 0), 0)}
          </strong>
          </div>
      </div>

      <div className="admin-panel-card">
        <h2>Recent Orders</h2>

        {orders.length === 0 ? (
          <p>No orders found.</p>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map(order => (
                  <tr key={order._id}>
                    <td>{order._id}</td>
                    <td>₹{order.totalAmount}</td>
                    <td>{order.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  // FOOD MANAGEMENT
  const renderFoods = () => (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1>Food Management</h1>
          <p>Add, edit and delete food items.</p>
        </div>

        <button onClick={() => {
          setEditingFood(null);
          setFoodForm({
            name: "",
            description: "",
            price: "",
            category: "",
            image: "",
          });
          setShowFoodForm(true);
        }}>
          + Add Food
        </button>
      </div>

      {showFoodForm && (
        <div className="admin-form-card">
          <h2>{editingFood ? "Edit Food" : "Add New Food"}</h2>

          <form onSubmit={editingFood ? handleUpdateFood : handleAddFood}>
            <input
              name="name"
              placeholder="Food name"
              value={foodForm.name}
              onChange={handleFoodChange}
              required
            />

            <input
              name="description"
              placeholder="Description"
              value={foodForm.description}
              onChange={handleFoodChange}
              required
            />

            <input
              name="price"
              type="number"
              placeholder="Price"
              value={foodForm.price}
              onChange={handleFoodChange}
              required
            />

            <input
              name="category"
              placeholder="Category"
              value={foodForm.category}
              onChange={handleFoodChange}
              required
            />

            <input
              name="image"
              placeholder="Image URL"
              value={foodForm.image}
              onChange={handleFoodChange}
            />

            {foodForm.image.trim() && (
              <div className="admin-image-preview-box">
                <p>Image Preview</p>
                <FoodImage
                  src={foodForm.image}
                  name={foodForm.name}
                  preview
                />
              </div>
            )}

            <button type="submit" disabled={savingFood}>
              {savingFood
                ? "Saving..."
                : editingFood
                ? "Update Food"
                : "Add Food"}
            </button>

            <button type="button" onClick={resetFoodForm}>
              Cancel
            </button>
          </form>
        </div>
      )}

      <div className="admin-panel-card">
        <h2>Food Items ({foods.length})</h2>

        {loadingFoods ? (
          <p>Loading foods...</p>
        ) : foods.length === 0 ? (
          <p>No food items found.</p>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {foods.map(food => (
                  <tr key={food._id}>
                    <td>
                      <FoodImage
                        src={food.image}
                        name={food.name}
                      />
                    </td>

                    <td>{food.name}</td>
                    <td>{food.description}</td>
                    <td>{food.category}</td>
                    <td>₹{food.price}</td>

                    <td>
                      <button
                        className="edit-btn"
                        onClick={() => handleEditFood(food)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => handleDeleteFood(food._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  // ORDER MANAGEMENT
  const renderOrders = () => (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1>Order Management</h1>
          <p>Manage customer orders.</p>
        </div>

        <button onClick={loadOrders}>Refresh Orders</button>
      </div>

      <div className="admin-panel-card">
        {loadingOrders ? (
          <p>Loading orders...</p>
        ) : orders.length === 0 ? (
          <p>No orders found.</p>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>

              <tbody>
                {orders.map(order => (
                  <tr key={order._id}>
                    <td>{order._id}</td>
                    <td>₹{order.totalAmount}</td>
                    <td>{order.paymentMethod || "N/A"}</td>
                    <td>{order.status}</td>
                    <td>
                      <select
                        value={order.status || "Pending"}
                        onChange={event =>
                          handleOrderStatus(order._id, event.target.value)
                        }
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Preparing">Preparing</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  // CUSTOMER MANAGEMENT
  const renderCustomers = () => (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1>Customers</h1>
          <p>View registered Food Express customers.</p>
        </div>

        <button onClick={loadCustomers} disabled={loadingCustomers}>
          {loadingCustomers ? "Loading..." : "Refresh Customers"}
        </button>
      </div>

      <div className="admin-panel-card">
        <h2>Registered Customers ({customers.length})</h2>

        {loadingCustomers ? (
          <p>Loading customers...</p>
        ) : customers.length === 0 ? (
          <p>No registered customers found.</p>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                </tr>
              </thead>

              <tbody>
                {customers.map(customer => (
                  <tr key={customer._id}>
                    <td>{customer.name || "N/A"}</td>
                    <td>{customer.email || "N/A"}</td>
                    <td>{customer.phone || "N/A"}</td>
                    <td>{customer.address || "N/A"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  // CATEGORIES
  const renderCategories = () => {
    const categories = [
      ...new Set(foods.map(food => food.category).filter(Boolean)),
    ];

    return (
      <div className="admin-content">
        <h1>Categories</h1>

        <div className="admin-panel-card">
          {categories.length === 0 ? (
            <p>No categories found.</p>
          ) : (
            categories.map(category => (
              <div className="category-card" key={category}>
                <h3>{category}</h3>
                <p>
                  {foods.filter(food => food.category === category).length}
                  {" "}food item(s)
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={darkMode ? "admin-wrapper dark" : "admin-wrapper"}>
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <h2>🍴 FoodAdmin</h2>
          <span>Food Delivery</span>
        </div>

        <nav className="admin-nav">
          <button
            className={activeMenu === "dashboard" ? "active" : ""}
            onClick={() => setActiveMenu("dashboard")}
          >
            Dashboard
          </button>

          <button
            className={activeMenu === "foods" ? "active" : ""}
            onClick={() => setActiveMenu("foods")}
          >
            Foods
          </button>

          <button
            className={activeMenu === "orders" ? "active" : ""}
            onClick={() => setActiveMenu("orders")}
          >
            Orders
          </button>

          <button
            className={activeMenu === "customers" ? "active" : ""}
            onClick={() => {
              setActiveMenu("customers");
              loadCustomers();
            }}
          >
            Customers
          </button>

          <button
            className={activeMenu === "categories" ? "active" : ""}
            onClick={() => setActiveMenu("categories")}
          >
            Categories
          </button>
        </nav>

        <div className="admin-sidebar-bottom">
          <button onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
          </button>

          <button onClick={handleLogout}>Logout</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <h2>Admin Panel</h2>

          <button onClick={() => {
            loadFoods();
            loadOrders();
            if (activeMenu === "customers") loadCustomers();
          }}>
            🔄 Refresh
          </button>
        </header>

        {activeMenu === "dashboard" && renderDashboard()}
        {activeMenu === "foods" && renderFoods()}
        {activeMenu === "orders" && renderOrders()}
        {activeMenu === "customers" && renderCustomers()}
        {activeMenu === "categories" && renderCategories()}
      </main>
    </div>
  );
}

export default Admin;
