import React, { useEffect, useState, useRef } from "react";
import FarmerSidebar from "../components/FarmerSidebar.jsx";
import useProductStore from "../store/useProductStore.js";
import { useAuthStore } from "../store/useAuthStore.js";
import { axiosInstance } from "../lib/axios.js";
import { FaBars } from "react-icons/fa";

function SidebarDrawer({ open, onClose, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="fixed inset-0 bg-black bg-opacity-30" onClick={onClose} />
      <div className="relative z-10 w-64 max-w-full h-full bg-[#2d5016] shadow-xl animate-slideInLeft">
        <button
          className="absolute top-3 right-3 text-white text-2xl font-bold focus:outline-none"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          ×
        </button>
        {children}
      </div>
    </div>
  );
}

const ProductCard = ({ product, onDelist, isOwner, isDelisting }) => {
  const getStatusColor = (isAvailable) => {
    return isAvailable
      ? "bg-green-100 text-green-800"
      : "bg-red-100 text-red-800";
  };

  const getStatusText = (isAvailable) => {
    return isAvailable ? "Active" : "Low Stock";
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {/* Product Image */}
      <div className="h-48 bg-gray-200 flex items-center justify-center">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-gray-500 text-lg font-medium">
            {product.name}
          </span>
        )}
      </div>

      {/* Product Details */}
      <div className="p-4">
        {/* Header with name and status */}
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-gray-800">
            {product.name}
          </h3>
          <span
            className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(
              product.isAvailable
            )}`}
          >
            {getStatusText(product.isAvailable)}
          </span>
        </div>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-3">{product.description}</p>

        {/* Price and Stock */}
        <div className="flex justify-between items-center mb-2">
          <span className="text-lg font-bold text-gray-800">
            GH₵{product.price}/{product.unit}
          </span>
          <span className="text-sm text-gray-600">
            Stock: {product.availableQuantity}
          </span>
        </div>

        {/* Category and Location */}
        <div className="flex justify-between items-center mb-4">
          <span className="text-sm text-gray-600">
            Category: {product.category}
          </span>
          <span className="text-sm text-gray-600">
            Location: {product.location}
          </span>
        </div>

        {/* Delist Button */}
        {isOwner && (
          <button
            onClick={() => onDelist(product)}
            disabled={isDelisting}
            className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
          >
            {isDelisting ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-3 h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Delisting...
              </>
            ) : (
              <>🗑️ Delist Product</>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

const ProductListingForm = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    description: "",
    price: "",
    unit: "",
    availableQuantity: "",
    image: "",
    location: "",
  });
  const [errors, setErrors] = useState({});
  const [showForm, setShowForm] = useState(false);

  const categories = [
    "Vegetables",
    "Fruits",
    "Grains",
    "Legumes",
    "Dairy",
    "Meat",
    "Poultry",
    "Fish",
    "Herbs",
    "Other",
  ];

  const units = [
    "kg",
    "g",
    "lb",
    "piece",
    "dozen",
    "bunch",
    "liter",
    "bag",
    "box",
    "crate",
  ];

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Product name is required";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Product name must be at least 2 characters";
    }

    if (!formData.category) {
      newErrors.category = "Category is required";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    } else if (formData.description.trim().length < 10) {
      newErrors.description = "Description must be at least 10 characters";
    }

    if (!formData.price) {
      newErrors.price = "Price is required";
    } else if (isNaN(formData.price) || parseFloat(formData.price) <= 0) {
      newErrors.price = "Price must be a valid positive number";
    }

    if (!formData.unit) {
      newErrors.unit = "Unit is required";
    }

    if (!formData.availableQuantity) {
      newErrors.availableQuantity = "Available quantity is required";
    } else if (formData.availableQuantity.trim().length === 0) {
      newErrors.availableQuantity = "Available quantity cannot be empty";
    }

    if (!formData.location.trim()) {
      newErrors.location = "Location is required";
    } else if (formData.location.trim().length < 2) {
      newErrors.location = "Location must be at least 2 characters";
    }

    // Make image required and validate URL
    if (!formData.image.trim()) {
      newErrors.image = "Image URL is required";
    } else if (!isValidUrl(formData.image)) {
      newErrors.image = "Please enter a valid image URL";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("[ProductListingForm] handleSubmit called");
    if (!validateForm()) {
      return;
    }
    const productData = {
      ...formData,
      price: parseFloat(formData.price),
      availableQuantity: formData.availableQuantity,
    };
    console.log("[ProductListingForm] Submitting productData:", productData);
    onSubmit(productData);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      category: "",
      description: "",
      price: "",
      unit: "",
      availableQuantity: "",
      image: "",
      location: "",
    });
    setErrors({});
  };

  return (
    <div className="bg-white rounded-lg shadow-md mb-6">
      <div className="p-4 border-b">
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center justify-between w-full text-left"
        >
          <h2 className="text-xl font-bold text-gray-800">
            📦 List New Product
          </h2>
          <span className="text-2xl text-gray-500">{showForm ? "−" : "+"}</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Product Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Product Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.name ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter product name"
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name}</p>
              )}
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.category ? "border-red-500" : "border-gray-300"
                }`}
              >
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="text-red-500 text-sm mt-1">{errors.category}</p>
              )}
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price (GH₵) *
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.price ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="0.00"
              />
              {errors.price && (
                <p className="text-red-500 text-sm mt-1">{errors.price}</p>
              )}
            </div>

            {/* Unit */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Unit *
              </label>
              <select
                name="unit"
                value={formData.unit}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.unit ? "border-red-500" : "border-gray-300"
                }`}
              >
                <option value="">Select unit</option>
                {units.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
              {errors.unit && (
                <p className="text-red-500 text-sm mt-1">{errors.unit}</p>
              )}
            </div>

            {/* Available Quantity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Available Quantity *
              </label>
              <input
                type="text"
                name="availableQuantity"
                value={formData.availableQuantity}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.availableQuantity
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
                placeholder="Enter quantity"
              />
              {errors.availableQuantity && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.availableQuantity}
                </p>
              )}
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location *
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.location ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter location"
              />
              {errors.location && (
                <p className="text-red-500 text-sm mt-1">{errors.location}</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.description ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Describe your product..."
            />
            {errors.description && (
              <p className="text-red-500 text-sm mt-1">{errors.description}</p>
            )}
          </div>

          {/* Image URL */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Image URL *
            </label>
            <input
              type="url"
              name="image"
              value={formData.image}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.image ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="https://example.com/image.jpg"
              required
            />
            {errors.image && (
              <p className="text-red-500 text-sm mt-1">{errors.image}</p>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex gap-4 mt-6">
            <button
              type="submit"
              disabled={isLoading}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg transition-colors duration-200 flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-3 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Listing Product...
                </>
              ) : (
                <>📦 List Product</>
              )}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg transition-colors duration-200"
            >
              Clear Form
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

// Simple Toast component
const Toast = ({ message, type, onClose }) => (
  <div
    className={`fixed top-6 right-6 z-50 px-6 py-3 rounded shadow-lg text-white transition-all duration-300 ${
      type === "success" ? "bg-green-600" : "bg-red-600"
    }`}
    role="alert"
  >
    <div className="flex items-center justify-between">
      <span>{message}</span>
      <button onClick={onClose} className="ml-4 text-xl font-bold">
        ×
      </button>
    </div>
  </div>
);

const ProductsPage = () => {
  const { products, loading, error, fetchApprovedProducts, delistProduct } =
    useProductStore();
  const { authUser } = useAuthStore();
  const [delistingId, setDelistingId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });
  // ...existing code...

  useEffect(() => {
    fetchApprovedProducts(1, 10);
  }, [fetchApprovedProducts]);

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type }), 3000);
  };

  const handleDelist = async (product) => {
    if (!authUser) {
      showToast("You must be logged in to delist products.", "error");
      return;
    }
    // Always compare string IDs, handle both object and string for product.farmer
    const farmerId =
      typeof product.farmer === "object" && product.farmer !== null
        ? product.farmer._id
        : product.farmer;
    if (String(authUser._id) !== String(farmerId)) {
      showToast(
        "You are not the owner of this product and cannot delist it.",
        "error"
      );
      return;
    }
    if (
      window.confirm(`Are you sure you want to delist \"${product.name}\"?`)
    ) {
      setDelistingId(product._id);
      try {
        const result = await delistProduct(product._id, authUser._id);
        if (result.success) {
          showToast("Product delisted successfully!", "success");
        } else {
          showToast(`Failed to delist product: ${result.error}`, "error");
        }
      } catch (error) {
        showToast(`Error delisting product: ${error.message}`, "error");
      } finally {
        setDelistingId(null);
      }
    }
  };

  // Product listing logic using axiosInstance and userId from authUser._id
  const handleListProduct = async (productData) => {
    if (!authUser) {
      showToast("You must be logged in to list products.", "error");
      return;
    }
    try {
      const response = await axiosInstance.post("products/list-product", {
        ...productData,
        userId: authUser._id,
      });
      if (response.data && (response.data.success || response.data.message)) {
        showToast("Product listed successfully!", "success");
        fetchApprovedProducts(1, 10);
      } else {
        showToast(
          "Failed to list product: " +
            (response.data?.error || response.data?.message || "Unknown error"),
          "error"
        );
      }
    } catch (error) {
      showToast(
        "Error listing product: " +
          (error.response?.data?.error || error.message),
        "error"
      );
    }
  };

  const handleRefresh = () => {
    fetchApprovedProducts(1, 10);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Navbar */}
      <div className="lg:hidden bg-white shadow-md p-4 flex items-center justify-between">
        <button
          onClick={() => setSidebarOpen(true)}
          className="text-gray-600 hover:text-gray-800"
        >
          <FaBars size={24} />
        </button>
        <h1 className="text-xl font-bold text-gray-800">My Products</h1>
        <div className="w-6"></div> {/* Spacer for centering */}
      </div>

      {toast.show && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() =>
            setToast({ show: false, message: "", type: toast.type })
          }
        />
      )}

      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <div className="sticky top-0 h-screen min-h-screen flex-shrink-0 hidden lg:block">
          <FarmerSidebar />
        </div>

        {/* Mobile Sidebar Drawer */}
        <SidebarDrawer open={sidebarOpen} onClose={() => setSidebarOpen(false)}>
          <FarmerSidebar />
        </SidebarDrawer>

        {/* Main Content */}
        <div className="flex-1 p-4 lg:p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div className="hidden lg:block">
              <h1 className="text-3xl font-bold text-gray-800">My Products</h1>
              <p className="text-gray-600 mt-1">Manage your listed products</p>
            </div>
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition-colors duration-200"
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {/* Product Listing Form */}
          <ProductListingForm
            onSubmit={handleListProduct}
            isLoading={loading}
          />

          {/* Error Message */}
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          {/* Loading State */}
          {loading && products.length === 0 ? (
            <div className="flex justify-center items-center h-64">
              <div className="text-center">
                <svg
                  className="animate-spin h-8 w-8 text-blue-600 mx-auto mb-4"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                <p className="text-gray-600">Loading products...</p>
              </div>
            </div>
          ) : (
            <>
              {/* Products Grid */}
              {products.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products
                    .filter((product) => {
                      if (!authUser) return false;
                      const farmerId =
                        product.farmer && typeof product.farmer === "object"
                          ? product.farmer._id
                          : product.farmer;
                      return String(farmerId) === String(authUser._id);
                    })
                    .map((product) => {
                      const farmerId =
                        product.farmer && typeof product.farmer === "object"
                          ? product.farmer._id
                          : product.farmer;
                      return (
                        <ProductCard
                          key={product._id}
                          product={product}
                          onDelist={handleDelist}
                          isOwner={String(authUser._id) === String(farmerId)}
                          isDelisting={delistingId === product._id}
                        />
                      );
                    })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="bg-gray-100 rounded-full w-24 h-24 mx-auto flex items-center justify-center mb-4">
                    <svg
                      className="w-12 h-12 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No products found
                  </h3>
                  <p className="text-gray-500 mb-4">
                    You haven't listed any products yet.
                  </p>
                  <button
                    onClick={handleRefresh}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                  >
                    Try Again
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
