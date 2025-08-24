import React, { useEffect, useState } from "react";
import { axiosInstance } from "../lib/axios.js";
import { useAuthStore } from "../store/useAuthStore.js";
import {
  FaCheck,
  FaTimes,
  FaMoneyBillWave,
  FaUserTie,
  FaBox,
  FaSeedling,
  FaSignOutAlt,
  FaChartBar,
} from "react-icons/fa";

const AdminDashboard = () => {
  const { authUser, logout } = useAuthStore();
  const [pendingProducts, setPendingProducts] = useState([]);
  const [farmersStats, setFarmersStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("earnings");
  const [actionLoading, setActionLoading] = useState({});
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });
  const [imageModal, setImageModal] = useState({
    open: false,
    src: "",
    name: "",
  });

  // Role check
  useEffect(() => {
    if (!authUser?.role?.includes("admin")) {
      showToast("Access denied: Admins only", "error");
    }
  }, [authUser]);

  // Fetch pending products
  useEffect(() => {
    if (!authUser?.role?.includes("admin")) return;
    const fetchPending = async () => {
      try {
        const res = await axiosInstance.get("admin/pending-products");
        // Ensure farmer is populated
        setPendingProducts(
          Array.isArray(res.data.products) ? res.data.products : []
        );
      } catch {
        showToast("Failed to fetch pending products", "error");
        setPendingProducts([]);
      }
    };
    fetchPending();
  }, [authUser]);

  // Fetch farmers stats (earnings)
  useEffect(() => {
    if (!authUser?.role?.includes("admin")) return;
    const fetchStats = async () => {
      try {
        const res = await axiosInstance.get("admin/farmer-stats");
        setFarmersStats(Array.isArray(res.data) ? res.data : []);
      } catch {
        showToast("Failed to fetch farmer stats", "error");
        setFarmersStats([]);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [authUser]);

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type }), 3000);
  };

  // Approve/Reject product
  const handleProductAction = async (productId, status) => {
    setActionLoading((prev) => ({ ...prev, [productId]: status }));
    try {
      await axiosInstance.patch(`admin/product/${productId}`, { status });
      setPendingProducts((prev) => prev.filter((p) => p._id !== productId));
      showToast(`Product ${status === "approved" ? "approved" : "rejected"}!`);
    } catch {
      showToast("Action failed", "error");
    } finally {
      setActionLoading((prev) => ({ ...prev, [productId]: null }));
    }
  };

  if (!authUser?.role?.includes("admin")) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        {toast.show && (
          <div
            className={`fixed top-6 right-6 z-50 px-6 py-3 rounded shadow-lg text-white transition-all duration-300 ${
              toast.type === "success" ? "bg-green-600" : "bg-red-600"
            }`}
          >
            <span>{toast.message}</span>
          </div>
        )}
        <div className="bg-white p-10 rounded-2xl shadow-lg border border-red-200 text-center">
          <h1 className="text-3xl font-bold text-red-600 mb-2">
            Access Denied
          </h1>
          <p className="text-gray-600">
            You must be an admin to view this page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#1a2b19]">
      {/* Sidebar */}
      <aside className="w-72 min-h-screen bg-[#22331f] flex flex-col shadow-2xl border-r border-green-900">
        <div className="flex items-center gap-3 px-8 py-8 border-b border-green-900">
          <div className="w-10 h-10 rounded-full bg-green-700 flex items-center justify-center">
            <FaUserTie className="text-white text-2xl" />
          </div>
          <span className="text-2xl font-extrabold text-white tracking-wide">
            FarmConnect Admin
          </span>
        </div>
        <nav className="flex-1 px-6 py-8 space-y-2">
          <button
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-lg font-semibold transition ${
              activeTab === "earnings"
                ? "bg-green-900/80 text-green-100"
                : "text-green-100 hover:bg-green-900/60"
            }`}
            onClick={() => setActiveTab("earnings")}
          >
            <FaMoneyBillWave className="text-green-400" /> Earnings
          </button>
          <button
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-lg font-semibold transition ${
              activeTab === "pending"
                ? "bg-green-900/80 text-green-100"
                : "text-green-100 hover:bg-green-900/60"
            }`}
            onClick={() => setActiveTab("pending")}
          >
            <FaBox className="text-yellow-400" /> Pending Products
          </button>
        </nav>
        <div className="mt-auto px-6 pb-8">
          <button
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-lg font-semibold text-white bg-red-600 hover:bg-red-700 transition"
            onClick={logout}
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen bg-gradient-to-br from-[#1a2b19] via-[#22331f] to-[#2d5016] px-0 md:px-10 py-10">
        {/* Toast */}
        {toast.show && (
          <div
            className={`fixed top-6 right-6 z-50 px-6 py-3 rounded shadow-lg text-white transition-all duration-300 ${
              toast.type === "success" ? "bg-green-600" : "bg-red-600"
            }`}
          >
            <span>{toast.message}</span>
          </div>
        )}

        {/* Header */}
        <header className="flex items-center justify-between mb-10">
          <h1 className="text-4xl font-extrabold text-green-100 flex items-center gap-3">
            <FaUserTie className="text-green-400" /> Admin Dashboard
          </h1>
          <div className="flex items-center gap-4">
            <div className="bg-green-900 text-green-100 px-6 py-3 rounded-xl font-semibold text-lg shadow">
              {authUser?.fullName}
            </div>
          </div>
        </header>

        <main className="flex-1">
          {/* Tab: Farmer Earnings */}
          {activeTab === "earnings" && (
            <section className="mb-14">
              <h2 className="text-2xl font-bold text-green-200 mb-6 flex items-center gap-2">
                <FaMoneyBillWave className="text-green-400" /> Farmer Earnings
                Overview
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {farmersStats.length === 0 && !loading && (
                  <div className="text-green-300 col-span-3">
                    No farmer stats available.
                  </div>
                )}
                {farmersStats.map((farmer) => (
                  <div
                    key={farmer._id}
                    className="bg-[#22331f] rounded-2xl shadow-lg p-7 border border-green-900 hover:shadow-2xl transition flex flex-col"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <FaUserTie className="text-green-400" />
                      <span className="font-bold text-lg text-green-100">
                        {farmer.fullName}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 text-green-300">
                        <FaSeedling /> Bulk Orders:{" "}
                        <span className="font-semibold">
                          GH₵{farmer.bulkOrderEarnings.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-yellow-300">
                        <FaBox /> Product Sales:{" "}
                        <span className="font-semibold">
                          GH₵{farmer.productEarnings.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-green-200">
                        Total:{" "}
                        <span className="font-bold text-xl text-green-100">
                          GH₵
                          {(
                            farmer.bulkOrderEarnings + farmer.productEarnings
                          ).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="col-span-3 text-center text-green-300">
                    Loading...
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Tab: Pending Products */}
          {activeTab === "pending" && (
            <section>
              <h2 className="text-2xl font-bold text-yellow-200 mb-6 flex items-center gap-2">
                <FaBox className="text-yellow-400" /> Pending Product Approvals
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {pendingProducts.length === 0 && !loading && (
                  <div className="text-green-300 col-span-3">
                    No pending products.
                  </div>
                )}
                {pendingProducts.map((product) => (
                  <div
                    key={product._id}
                    className="bg-[#22331f] rounded-2xl shadow-lg p-6 border border-yellow-900 hover:shadow-2xl transition flex flex-col relative"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <FaSeedling className="text-yellow-400" />
                      <span className="font-bold text-lg text-yellow-100">
                        {product.name}
                      </span>
                    </div>
                    <div className="mb-2 text-sm text-green-200">
                      <span className="font-semibold">Farmer:</span>{" "}
                      {product.farmer?.fullName || "Unknown"}
                    </div>
                    <div className="mb-2 text-sm text-green-200">
                      <span className="font-semibold">Category:</span>{" "}
                      {product.category}
                    </div>
                    <div className="mb-2 text-sm text-green-200">
                      <span className="font-semibold">Price:</span> GH₵
                      {product.price}
                    </div>
                    <div className="mb-2 text-sm text-green-200">
                      <span className="font-semibold">Location:</span>{" "}
                      {product.location}
                    </div>
                    {/* Product Image Thumbnail */}
                    <div className="mb-3 flex justify-center">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-24 h-24 object-cover rounded-lg border-2 border-green-900 cursor-pointer shadow"
                        onClick={() =>
                          setImageModal({
                            open: true,
                            src: product.image,
                            name: product.name,
                          })
                        }
                      />
                    </div>
                    <div className="flex gap-2 mt-2">
                      <button
                        className={`flex-1 bg-green-700 hover:bg-green-800 text-white py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition ${
                          actionLoading[product._id] === "approved"
                            ? "opacity-60 cursor-not-allowed"
                            : ""
                        }`}
                        onClick={() =>
                          handleProductAction(product._id, "approved")
                        }
                        disabled={!!actionLoading[product._id]}
                      >
                        {actionLoading[product._id] === "approved" ? (
                          <span className="flex items-center gap-2">
                            <svg
                              className="animate-spin h-4 w-4 mr-1 text-white"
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
                                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                              ></path>
                            </svg>{" "}
                            Approving...
                          </span>
                        ) : (
                          <>
                            <FaCheck /> Approve
                          </>
                        )}
                      </button>
                      <button
                        className={`flex-1 bg-red-700 hover:bg-red-800 text-white py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition ${
                          actionLoading[product._id] === "rejected"
                            ? "opacity-60 cursor-not-allowed"
                            : ""
                        }`}
                        onClick={() =>
                          handleProductAction(product._id, "rejected")
                        }
                        disabled={!!actionLoading[product._id]}
                      >
                        {actionLoading[product._id] === "rejected" ? (
                          <span className="flex items-center gap-2">
                            <svg
                              className="animate-spin h-4 w-4 mr-1 text-white"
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
                                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                              ></path>
                            </svg>{" "}
                            Rejecting...
                          </span>
                        ) : (
                          <>
                            <FaTimes /> Reject
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="col-span-3 text-center text-green-300">
                    Loading...
                  </div>
                )}
              </div>
            </section>
          )}
        </main>

        {/* Image Modal */}
        {imageModal.open && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80"
            onClick={() => setImageModal({ open: false, src: "", name: "" })}
          >
            <div
              className="bg-[#22331f] rounded-2xl p-6 shadow-2xl max-w-lg w-full flex flex-col items-center relative"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={imageModal.src}
                alt={imageModal.name}
                className="w-full max-h-[60vh] object-contain rounded-xl border-2 border-green-900 mb-4"
              />
              <div className="text-lg font-bold text-green-100 mb-2">
                {imageModal.name}
              </div>
              <button
                className="absolute top-3 right-3 text-white bg-red-600 hover:bg-red-700 rounded-full p-2"
                onClick={() =>
                  setImageModal({ open: false, src: "", name: "" })
                }
              >
                <FaTimes />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
