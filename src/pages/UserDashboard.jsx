import React, { useState, useRef, useEffect } from "react";
import UserSidebar from "../components/UserSidebar.jsx";
import { useAuthStore } from "../store/useAuthStore.js";
import { axiosInstance } from "../lib/axios.js";
import {
  FaUserCircle,
  FaShoppingCart,
  FaBoxOpen,
  FaHandshake,
  FaChartBar,
  FaSignOutAlt,
  FaBars,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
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

function getInitials(name) {
  if (!name) return "U";
  const parts = name.split(" ");
  return parts.length === 1
    ? parts[0][0]
    : parts[0][0] + parts[parts.length - 1][0];
}

export default function UserDashboard() {
  const { authUser, logout } = useAuthStore();
  const navigate = useNavigate();
  const [showProfile, setShowProfile] = useState(false);
  const avatarRef = useRef(null);
  const dropdownRef = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Stats state
  const [orderCount, setOrderCount] = useState(0);
  const [bulkOrderCount, setBulkOrderCount] = useState(0);
  const [cartCount, setCartCount] = useState(0);

  // Fetch stats on mount
  useEffect(() => {
    async function fetchStats() {
      if (!authUser?._id) return;
      // Orders
      try {
        const res = await axiosInstance.get(
          `order/buyer-orders/${authUser._id}`
        );
        setOrderCount(
          Array.isArray(res.data.orders) ? res.data.orders.length : 0
        );
      } catch {
        setOrderCount(0);
      }
      // Bulk Orders Joined
      try {
        const res = await axiosInstance.get(
          `bulk-order/joined/${authUser._id}`
        );
        setBulkOrderCount(Array.isArray(res.data) ? res.data.length : 0);
      } catch {
        setBulkOrderCount(0);
      }
      // Cart Items
      try {
        const res = await axiosInstance.get(`cart/${authUser._id}`);
        setCartCount(Array.isArray(res.data) ? res.data.length : 0);
      } catch {
        setCartCount(0);
      }
    }
    fetchStats();
  }, [authUser?._id]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClick(e) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target) &&
        avatarRef.current &&
        !avatarRef.current.contains(e.target)
      ) {
        setShowProfile(false);
      }
    }
    if (showProfile) {
      document.addEventListener("mousedown", handleClick);
    } else {
      document.removeEventListener("mousedown", handleClick);
    }
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showProfile]);

  // Quick action navigation
  const quickActions = [
    {
      label: "Browse Products",
      icon: <FaShoppingCart className="text-green-700 text-2xl" />,
      onClick: () => navigate("/user/products"),
    },
    {
      label: "My Orders",
      icon: <FaBoxOpen className="text-green-700 text-2xl" />,
      onClick: () => navigate("/user/orders"),
    },
    {
      label: "Bulk Orders",
      icon: <FaHandshake className="text-green-700 text-2xl" />,
      onClick: () => navigate("/user/bulk-order"),
    },
  ];

  const stats = [
    {
      label: "Total Orders",
      value: orderCount,
      icon: <FaBoxOpen className="text-green-600 text-xl" />,
    },
    {
      label: "Bulk Orders Joined",
      value: bulkOrderCount,
      icon: <FaHandshake className="text-green-600 text-xl" />,
    },
    {
      label: "Cart Items",
      value: cartCount,
      icon: <FaShoppingCart className="text-green-600 text-xl" />,
    },
  ];

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-white to-green-100">
      {/* Sidebar for md+ screens */}
      <div
        className="sticky top-0 min-h-screen flex-shrink-0 hidden md:block"
        style={{ backgroundColor: "#2d5016" }}
      >
        <UserSidebar activeTab="dashboard" />
      </div>

      {/* Sidebar drawer for mobile */}
      <SidebarDrawer open={sidebarOpen} onClose={() => setSidebarOpen(false)}>
        <UserSidebar activeTab="dashboard" />
      </SidebarDrawer>

      <div className="flex-1 flex flex-col min-h-screen relative overflow-x-hidden">
        {/* Top navbar for mobile */}
        <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#2d5016] sticky top-0 z-30">
          <button
            className="text-white text-2xl focus:outline-none"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <FaBars />
          </button>
          <span className="text-white font-bold text-lg">FarmConnect</span>
          <button
            ref={avatarRef}
            className="flex items-center gap-2 focus:outline-none"
            onClick={() => setShowProfile((v) => !v)}
            title="View Profile"
          >
            <div className="w-10 h-10 rounded-full bg-green-700 flex items-center justify-center text-white font-bold text-lg shadow">
              {getInitials(authUser?.fullName)}
            </div>
          </button>
        </div>

        {/* Profile Dropdown (mobile & desktop) */}
        {showProfile && (
          <div
            ref={dropdownRef}
            className="absolute right-4 top-16 md:right-6 md:top-20 w-80 bg-white rounded-2xl shadow-xl border border-green-100 p-6 z-50 animate-fadeIn"
            style={{ minWidth: 280 }}
          >
            <div className="flex flex-col items-center mb-4">
              <div className="w-20 h-20 rounded-full bg-green-700 flex items-center justify-center text-white font-bold text-3xl mb-2">
                {getInitials(authUser?.fullName)}
              </div>
              <div className="font-bold text-green-900 text-xl">
                {authUser?.fullName}
              </div>
              <div className="text-gray-500">{authUser?.email}</div>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div>
                <span className="text-gray-500 text-sm">Phone: </span>
                <span className="font-semibold text-green-900">
                  {authUser?.phoneNumber || "-"}
                </span>
              </div>
              <div>
                <span className="text-gray-500 text-sm">Region: </span>
                <span className="font-semibold text-green-900">
                  {authUser?.buyerInfo?.region || "-"}
                </span>
              </div>
              <div>
                <span className="text-gray-500 text-sm">District: </span>
                <span className="font-semibold text-green-900">
                  {authUser?.buyerInfo?.district || "-"}
                </span>
              </div>
              <div>
                <span className="text-gray-500 text-sm">Business Type: </span>
                <span className="font-semibold text-green-900">
                  {authUser?.buyerInfo?.businessType || "-"}
                </span>
              </div>
            </div>
            <button
              className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-semibold flex items-center justify-center gap-2 mt-2"
              onClick={logout}
            >
              <FaSignOutAlt /> Logout
            </button>
          </div>
        )}

        {/* Hero Section */}
        <section className="relative rounded-3xl overflow-hidden mb-8 sm:mb-10 shadow-lg border border-green-100 mx-2 sm:mx-6 flex flex-col md:flex-row items-center bg-white">
          <div className="flex-1 flex flex-col items-start justify-center p-6 sm:p-10 z-10">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-green-900 mb-4 leading-tight">
              Welcome, {authUser?.fullName || "User"}!
            </h1>
            <p className="text-green-800 text-base sm:text-lg mb-6 max-w-xl">
              {authUser?.buyerInfo?.businessType
                ? `Business Type: ${authUser.buyerInfo.businessType}`
                : "Explore the best farm produce, manage your orders, and join bulk deals with ease."}
            </p>
            <div className="flex gap-3 flex-wrap">
              {quickActions.map((action) => (
                <button
                  key={action.label}
                  onClick={action.onClick}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold flex items-center gap-2 shadow transition-all text-base"
                >
                  {action.icon} {action.label}
                </button>
              ))}
            </div>
          </div>
          <div className="hidden md:block flex-1 relative h-full min-h-[220px] sm:min-h-[320px]">
            <img
              src="/farm.jpg"
              alt="Farm Hero"
              className="absolute inset-0 w-full h-full object-cover object-center rounded-r-3xl"
              style={{ filter: "brightness(0.85)" }}
            />
          </div>
        </section>

        {/* Stats Section */}
        <section className="mx-2 sm:mx-6 mb-8 sm:mb-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-8">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="bg-white rounded-2xl shadow p-6 sm:p-8 flex flex-col items-center border border-green-100 hover:shadow-lg transition"
              >
                <div className="mb-2">{stat.icon}</div>
                <div className="text-2xl sm:text-3xl font-extrabold text-green-800 mb-1">
                  {stat.value}
                </div>
                <div className="text-gray-600 font-semibold text-base sm:text-lg">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* About Section */}
        <section className="mx-2 sm:mx-6 mb-8 sm:mb-10">
          <div className="bg-gradient-to-r from-green-100 via-white to-green-50 rounded-2xl shadow p-6 sm:p-8 text-center">
            <h2 className="text-xl sm:text-2xl font-bold text-green-900 mb-2">
              Why FarmConnect?
            </h2>
            <p className="text-gray-700 text-base sm:text-lg max-w-2xl mx-auto">
              At <span className="font-bold text-green-800">FarmConnect</span>,
              we connect you to the freshest produce directly from local
              farmers. Enjoy seamless ordering, transparent bulk deals, and a
              vibrant marketplace for all your agricultural needs. Our platform
              empowers you to support local agriculture while getting the best
              value and quality.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
