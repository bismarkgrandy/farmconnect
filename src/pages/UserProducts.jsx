import React, { useEffect, useState } from "react";
import useProductStore from "../store/useProductStore.js";
import { useAuthStore } from "../store/useAuthStore.js";
import UserSidebar from "../components/UserSidebar.jsx";
import { axiosInstance } from "../lib/axios.js";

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

function ProductCard({ product, onViewDetail, onAddToCart, addingToCart }) {
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-green-100 flex flex-col hover:shadow-2xl transition-all group">
      <div className="relative">
        <img
          src={product.image || "/farmItem.jpg"}
          alt={product.name}
          className="w-full h-44 object-cover rounded-t-2xl group-hover:scale-105 transition-transform"
        />
        <span className="absolute top-2 right-2 bg-green-700 text-white text-xs px-2 py-1 rounded-full shadow">
          ₵{product.price} / {product.unit}
        </span>
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-bold text-green-900 text-lg mb-1 truncate">
          {product.name}
        </h3>
        <div className="text-gray-600 text-xs mb-2 uppercase tracking-wide">
          {product.category}
        </div>
        <div className="text-gray-500 text-xs mb-2">
          Available: {product.availableQuantity}
        </div>
        <div className="flex gap-2 mt-auto">
          <button
            className="flex-1 bg-green-700 hover:bg-green-800 text-white py-1.5 rounded font-semibold transition"
            onClick={() => onViewDetail(product)}
          >
            View Detail
          </button>
          <button
            className="flex-1 bg-green-100 hover:bg-green-200 text-green-900 py-1.5 rounded font-semibold border border-green-200 transition disabled:opacity-60"
            onClick={() => onAddToCart(product)}
            disabled={addingToCart}
          >
            {addingToCart ? "Adding..." : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ProductDetailModal({ product, onClose }) {
  if (!product) return null;
  const farmer = product.farmer;
  return (
    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-4 sm:p-6 relative border border-green-100 mx-2">
      <button
        className="absolute top-3 right-3 text-gray-400 hover:text-green-700 text-2xl font-bold"
        onClick={onClose}
        aria-label="Close"
      >
        ×
      </button>
      <img
        src={product.image || "/farmItem.jpg"}
        alt={product.name}
        className="w-full h-40 sm:h-48 object-cover rounded-xl mb-4"
      />
      <h2 className="text-2xl font-bold text-green-900 mb-2">{product.name}</h2>
      <div className="text-gray-600 mb-2">Category: {product.category}</div>
      <div className="text-green-800 font-bold text-xl mb-2">
        ₵{product.price}{" "}
        <span className="text-sm font-normal text-gray-500">
          / {product.unit}
        </span>
      </div>
      <div className="text-gray-500 mb-2">
        Available: {product.availableQuantity}
      </div>
      <div className="text-gray-500 mb-2">Location: {product.location}</div>
      <div className="text-gray-700 mb-4 whitespace-pre-line">
        {product.description}
      </div>
      {farmer && (
        <div className="bg-green-50 rounded-lg p-3 mb-2 border border-green-100">
          <div className="font-semibold text-green-900 mb-1">
            Contact Farmer
          </div>
          <div className="text-sm text-gray-700">
            Name: {farmer.fullName || "N/A"}
          </div>
          {farmer.phoneNumber && (
            <div className="text-sm text-gray-700">
              Phone:{" "}
              <a
                href={`tel:${farmer.phoneNumber}`}
                className="text-green-800 underline"
              >
                {farmer.phoneNumber}
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function UserProducts() {
  const { products, loading, error, fetchApprovedProducts } = useProductStore();
  const { authUser } = useAuthStore();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [addingId, setAddingId] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const [search, setSearch] = useState("");
  const [searching, setSearching] = useState(false);
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [filtersActive, setFiltersActive] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchApprovedProducts();
  }, [fetchApprovedProducts]);

  const handleAddToCart = async (product) => {
    setAddingId(product._id);
    setSuccessMsg("");
    setErrMsg("");
    try {
      await axiosInstance.post(`cart/add/${authUser._id}`, {
        productId: product._id,
      });
      setSuccessMsg("Added to cart!");
    } catch (err) {
      setErrMsg(err.response?.data?.message || "Failed to add to cart");
    } finally {
      setAddingId(null);
      setTimeout(() => setSuccessMsg(""), 2000);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setSearching(true);
    setErrMsg("");
    const params = [];
    if (search.trim()) params.push(`keyword=${encodeURIComponent(search)}`);
    if (category.trim())
      params.push(`category=${encodeURIComponent(category)}`);
    if (minPrice) params.push(`minPrice=${minPrice}`);
    if (maxPrice) params.push(`maxPrice=${maxPrice}`);
    const query = params.length ? `?${params.join("&")}` : "";
    try {
      const res = await axiosInstance.get(`products/search${query}`);
      const data = res.data.products || res.data;
      useProductStore.setState({ products: data });
      setFiltersActive(params.length > 0);
    } catch (err) {
      setErrMsg(err.response?.data?.message || "No products found.");
      useProductStore.setState({ products: [] });
    } finally {
      setSearching(false);
    }
  };

  const handleReset = async () => {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setErrMsg("");
    setFiltersActive(false);
    await fetchApprovedProducts();
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-white to-green-100">
      {/* Sidebar for md+ screens */}
      <div
        className="sticky top-0 h-screen min-h-screen flex-shrink-0 hidden md:block"
        style={{ backgroundColor: "#2d5016" }}
      >
        <UserSidebar activeTab="products" />
      </div>

      {/* Sidebar drawer for mobile */}
      <SidebarDrawer open={sidebarOpen} onClose={() => setSidebarOpen(false)}>
        <UserSidebar activeTab="products" />
      </SidebarDrawer>

      <div className="flex-1 flex flex-col min-h-screen relative overflow-x-hidden">
        {/* Top navbar for mobile */}
        <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#2d5016] sticky top-0 z-30">
          <button
            className="text-white text-2xl focus:outline-none"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <svg
              width="28"
              height="28"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
          <span className="text-white font-bold text-lg">FarmConnect</span>
          <span className="w-8" />
        </div>

        {/* Header with Search and Filters */}
        <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 py-6 sm:py-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 sm:gap-6 mb-6 sm:mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-green-900 mb-2">
                Browse Farm Products
              </h1>
              <p className="text-gray-600 max-w-xl text-sm sm:text-base">
                Find the best farm produce. Use the filters below to refine your
                search.
              </p>
            </div>
            <form
              className="grid grid-cols-1 gap-2 sm:flex sm:flex-row sm:gap-4 items-end w-full"
              onSubmit={handleSearch}
            >
              <input
                type="text"
                className="border border-green-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white w-full sm:min-w-[180px]"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                disabled={searching}
              />
              <input
                type="text"
                className="border border-green-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white w-full sm:min-w-[120px]"
                placeholder="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={searching}
              />
              <input
                type="number"
                className="border border-green-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white w-full sm:w-28"
                placeholder="Min Price"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                min={0}
                disabled={searching}
              />
              <input
                type="number"
                className="border border-green-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white w-full sm:w-28"
                placeholder="Max Price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                min={0}
                disabled={searching}
              />
              <button
                type="submit"
                className="bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-lg font-semibold transition disabled:opacity-60 w-full sm:w-auto"
                disabled={searching}
              >
                {searching ? "Searching..." : "Search"}
              </button>
              {filtersActive && (
                <button
                  type="button"
                  className="bg-gray-200 hover:bg-gray-300 text-green-900 px-4 py-2 rounded-lg font-semibold transition w-full sm:w-auto ml-0 sm:ml-2"
                  onClick={handleReset}
                  disabled={searching}
                >
                  Reset Filters
                </button>
              )}
            </form>
          </div>
          {successMsg && (
            <div className="mb-2 text-green-700 font-semibold">
              {successMsg}
            </div>
          )}
          {errMsg && (
            <div className="mb-2 text-red-600 font-semibold">{errMsg}</div>
          )}
          <div className="bg-white rounded-2xl shadow-lg border border-green-100 p-3 sm:p-6">
            {loading ? (
              <div className="flex items-center justify-center text-green-700 text-lg min-h-[120px] sm:min-h-[200px]">
                Loading products...
              </div>
            ) : error ? (
              <div className="flex items-center justify-center text-red-600 text-lg min-h-[120px] sm:min-h-[200px]">
                {error}
              </div>
            ) : (
              <div className="relative">
                <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-8">
                  {products.length === 0 ? (
                    <div className="col-span-full text-gray-500 text-center">
                      No products available.
                    </div>
                  ) : (
                    products.map((product) => (
                      <ProductCard
                        key={product._id}
                        product={product}
                        onViewDetail={setSelectedProduct}
                        onAddToCart={handleAddToCart}
                        addingToCart={addingId === product._id}
                      />
                    ))
                  )}
                </div>
                {/* Modal for product detail (centered, scrollable) */}
                {selectedProduct && (
                  <div className="fixed inset-0 z-40 flex items-center justify-center bg-white/80 px-2 overflow-y-auto py-8">
                    <ProductDetailModal
                      product={selectedProduct}
                      onClose={() => setSelectedProduct(null)}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
