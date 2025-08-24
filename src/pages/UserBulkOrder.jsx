import React, { useEffect, useState } from "react";
import UserSidebar from "../components/UserSidebar.jsx";
import { axiosInstance } from "../lib/axios.js";
import { useAuthStore } from "../store/useAuthStore.js";
import {
  FaSeedling,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaUsers,
  FaBoxOpen,
  FaMoneyBillWave,
} from "react-icons/fa";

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

const ProgressBar = ({ value, max }) => {
  const percent = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
      <div
        className="bg-green-500 h-3 rounded-full transition-all duration-300"
        style={{ width: `${percent}%` }}
      ></div>
    </div>
  );
};

function BulkOrderModal({
  order,
  onClose,
  onJoin,
  joinQuantity,
  setJoinQuantity,
  loading,
}) {
  if (!order) return null;

  const percent = Math.min(
    100,
    Math.round((order.joinedQuantity / order.targetQuantity) * 100)
  );

  return (
    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-4 sm:p-6 relative border border-green-100 mx-2">
      <button
        className="absolute top-3 right-3 text-gray-400 hover:text-green-700 text-2xl font-bold"
        onClick={onClose}
        aria-label="Close"
      >
        ×
      </button>

      <h2 className="text-xl sm:text-2xl font-bold mb-4 text-green-900 flex items-center gap-2">
        <FaSeedling className="text-green-600" /> {order.product}
      </h2>

      <div className="space-y-3 mb-4">
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded text-green-700">
            <FaMapMarkerAlt className="text-green-500" />
            {order.targetLocation}
          </span>
          <span className="flex items-center gap-1 bg-blue-50 px-2 py-1 rounded text-blue-700">
            <FaCalendarAlt className="text-blue-500" />
            {new Date(order.deliveryDate).toLocaleDateString()}
          </span>
        </div>

        <div>
          <ProgressBar
            value={order.joinedQuantity}
            max={order.targetQuantity}
          />
          <div className="text-xs text-gray-500 mb-2">
            {order.joinedQuantity} of {order.targetQuantity} filled ({percent}%)
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-bold text-xl text-green-900">
            ₵{order.price}
          </span>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${
              order.status === "open"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {order.status.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block mb-1 font-semibold text-gray-700">
            Quantity to Join
          </label>
          <input
            type="number"
            min="1"
            className="w-full border border-green-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
            value={joinQuantity}
            onChange={(e) => setJoinQuantity(e.target.value)}
            disabled={loading}
            placeholder="Enter quantity"
          />
        </div>
        <button
          className="w-full bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-lg font-semibold transition disabled:opacity-60"
          onClick={onJoin}
          disabled={loading || order.status !== "open"}
        >
          {loading ? "Processing..." : "Join & Pay"}
        </button>
      </div>
    </div>
  );
}

const UserBulkOrdersPage = () => {
  const { authUser } = useAuthStore();
  const [bulkOrders, setBulkOrders] = useState([]);
  const [joinedOrders, setJoinedOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [joinQuantity, setJoinQuantity] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Fetch all bulk orders
  useEffect(() => {
    const fetchBulkOrders = async () => {
      try {
        const res = await axiosInstance.get("bulk-order/");
        setBulkOrders(res.data);
      } catch {
        showToast("Failed to fetch bulk orders", "error");
      }
    };
    fetchBulkOrders();
  }, []);

  // Fetch joined bulk orders
  useEffect(() => {
    if (!authUser) return;
    const fetchJoinedOrders = async () => {
      try {
        const res = await axiosInstance.get(
          `bulk-order/joined/${authUser._id}`
        );
        setJoinedOrders(res.data);
      } catch {
        showToast("Failed to fetch your joined orders", "error");
      }
    };
    fetchJoinedOrders();
  }, [authUser]);

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type }), 3000);
  };

  // Join a bulk order
  const handleJoin = async () => {
    if (!authUser) {
      showToast("You must be logged in to join.", "error");
      return;
    }
    if (!joinQuantity || isNaN(joinQuantity) || joinQuantity <= 0) {
      showToast("Enter a valid quantity.", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await axiosInstance.post("bulk-order/join", {
        bulkOrderId: selectedOrder._id,
        quantity: Number(joinQuantity),
        buyerId: authUser._id,
      });
      showToast("Joined! Redirecting to payment...");
      window.location.href = res.data.paystackUrl; // Redirect to Paystack
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to join bulk order",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-white to-green-100">
      {/* Sidebar for md+ screens */}
      <div
        className="sticky top-0 h-screen min-h-screen flex-shrink-0 hidden md:block"
        style={{ backgroundColor: "#2d5016" }}
      >
        <UserSidebar activeTab="bulk-order" />
      </div>

      {/* Sidebar drawer for mobile */}
      <SidebarDrawer open={sidebarOpen} onClose={() => setSidebarOpen(false)}>
        <UserSidebar activeTab="bulk-order" />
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

        {/* Toast Notification */}
        {toast.show && (
          <div
            className={`fixed top-6 right-6 z-50 px-6 py-3 rounded-lg shadow-lg text-white transition-all duration-300 ${
              toast.type === "success" ? "bg-green-600" : "bg-red-600"
            }`}
          >
            <div className="flex items-center justify-between">
              <span>{toast.message}</span>
              <button
                onClick={() => setToast({ show: false })}
                className="ml-4 text-xl font-bold hover:opacity-70"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 py-6 sm:py-8">
          {/* Header Section */}
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-green-900 mb-2 flex items-center gap-2">
              <FaBoxOpen className="text-green-600" />
              Bulk Orders Marketplace
            </h1>
            <p className="text-gray-600 text-sm sm:text-base">
              Join bulk orders to get better prices on farm products
            </p>
          </div>

          {/* Available Bulk Orders */}
          <div className="bg-white rounded-2xl shadow-lg border border-green-100 p-3 sm:p-6 mb-8">
            <h2 className="text-lg sm:text-xl font-bold text-green-900 mb-4 flex items-center gap-2">
              <FaSeedling className="text-green-600" />
              Available Bulk Orders
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {bulkOrders.length === 0 ? (
                <div className="col-span-full text-gray-500 text-center py-8">
                  No bulk orders available at the moment.
                </div>
              ) : (
                bulkOrders.map((order) => {
                  const percent = Math.min(
                    100,
                    Math.round(
                      (order.joinedQuantity / order.targetQuantity) * 100
                    )
                  );
                  return (
                    <div
                      key={order._id}
                      className="bg-gradient-to-br from-green-50 to-white rounded-xl shadow border border-green-100 hover:shadow-lg transition-all cursor-pointer p-4 sm:p-5 hover:border-green-300"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <FaSeedling className="text-green-500 flex-shrink-0" />
                          <h3 className="font-bold text-green-900 text-lg truncate">
                            {order.product}
                          </h3>
                        </div>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-semibold whitespace-nowrap ml-2 ${
                            order.status === "open"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {order.status.toUpperCase()}
                        </span>
                      </div>

                      <ProgressBar
                        value={order.joinedQuantity}
                        max={order.targetQuantity}
                      />

                      <div className="flex flex-wrap gap-1 sm:gap-2 text-xs sm:text-sm mb-3">
                        <span className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded text-green-700">
                          <FaMapMarkerAlt className="text-green-400" />
                          <span className="truncate">
                            {order.targetLocation}
                          </span>
                        </span>
                        <span className="flex items-center gap-1 bg-blue-50 px-2 py-1 rounded text-blue-700">
                          <FaCalendarAlt className="text-blue-400" />
                          {new Date(order.deliveryDate).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded text-yellow-700">
                          <FaUsers className="text-yellow-400" />
                          {order.participants.length}
                        </span>
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="font-bold text-lg text-green-900">
                          ₵{order.price}
                        </span>
                        <div className="text-xs text-gray-500 text-right">
                          {order.joinedQuantity} of {order.targetQuantity}
                          <br />({percent}% filled)
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Bulk Order Modal */}
            {selectedOrder && (
              <div className="fixed inset-0 z-40 flex items-center justify-center bg-white/80 px-2 overflow-y-auto py-8">
                <BulkOrderModal
                  order={selectedOrder}
                  onClose={() => setSelectedOrder(null)}
                  onJoin={handleJoin}
                  joinQuantity={joinQuantity}
                  setJoinQuantity={setJoinQuantity}
                  loading={loading}
                />
              </div>
            )}
          </div>

          {/* Joined Orders Section */}
          <div className="bg-white rounded-2xl shadow-lg border border-green-100 p-3 sm:p-6">
            <h2 className="text-lg sm:text-xl font-bold text-green-900 mb-4 flex items-center gap-2">
              <FaUsers className="text-green-600" />
              Your Joined Bulk Orders
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {joinedOrders.length === 0 ? (
                <div className="col-span-full text-gray-500 text-center py-8">
                  You haven't joined any bulk orders yet.
                </div>
              ) : (
                joinedOrders.map((order) => {
                  const percent = Math.min(
                    100,
                    Math.round(
                      (order.joinedQuantity / order.targetQuantity) * 100
                    )
                  );
                  const userParticipation = order.participants.find(
                    (p) => p.user === authUser._id
                  );

                  return (
                    <div
                      key={order._id}
                      className="bg-gradient-to-br from-blue-50 to-white rounded-xl shadow border border-blue-100 p-4 sm:p-5"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <FaSeedling className="text-green-500 flex-shrink-0" />
                          <h3 className="font-bold text-green-900 text-lg truncate">
                            {order.product}
                          </h3>
                        </div>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-semibold whitespace-nowrap ml-2 ${
                            order.status === "open"
                              ? "bg-green-100 text-green-700"
                              : order.status === "fulfilled"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {order.status.toUpperCase()}
                        </span>
                      </div>

                      <ProgressBar
                        value={order.joinedQuantity}
                        max={order.targetQuantity}
                      />

                      <div className="flex flex-wrap gap-1 sm:gap-2 text-xs sm:text-sm mb-3">
                        <span className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded text-green-700">
                          <FaMapMarkerAlt className="text-green-400" />
                          <span className="truncate">
                            {order.targetLocation}
                          </span>
                        </span>
                        <span className="flex items-center gap-1 bg-blue-50 px-2 py-1 rounded text-blue-700">
                          <FaCalendarAlt className="text-blue-400" />
                          {new Date(order.deliveryDate).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-lg text-green-900">
                            ₵{order.price}
                          </span>
                          <div className="text-xs text-gray-500 text-right">
                            {order.joinedQuantity} of {order.targetQuantity}
                            <br />({percent}% filled)
                          </div>
                        </div>

                        <div className="pt-2 border-t border-gray-100 space-y-1">
                          <div className="flex justify-between">
                            <span className="font-semibold text-gray-700">
                              Your Quantity:
                            </span>
                            <span className="text-green-900 font-semibold">
                              {userParticipation?.quantity || "N/A"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="font-semibold text-gray-700">
                              Payment:
                            </span>
                            {userParticipation?.paid ? (
                              <span className="text-green-600 font-semibold flex items-center gap-1">
                                <FaMoneyBillWave className="text-green-500" />
                                Paid
                              </span>
                            ) : (
                              <span className="text-yellow-600 font-semibold">
                                Pending
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserBulkOrdersPage;
