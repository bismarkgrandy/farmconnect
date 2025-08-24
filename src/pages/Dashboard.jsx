import { useState, useEffect, useRef } from "react";
import {
  User,
  ChevronDown,
  Truck,
  Box,
  ListOrdered,
  BarChart2,
  CloudSun,
  Droplets,
  Thermometer,
} from "lucide-react";
import FarmerSidebar from "../components/FarmerSidebar";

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
  if (!name) return "F";
  const parts = name.split(" ");
  return parts.length === 1
    ? parts[0][0]
    : parts[0][0] + parts[parts.length - 1][0];
}

export default function FarmerDashboard() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [authUser, setAuthUser] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const avatarRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("authUser");
    if (storedUser) {
      setAuthUser(JSON.parse(storedUser));
    }
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClick(e) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target) &&
        avatarRef.current &&
        !avatarRef.current.contains(e.target)
      ) {
        setProfileOpen(false);
      }
    }
    if (profileOpen) {
      document.addEventListener("mousedown", handleClick);
    } else {
      document.removeEventListener("mousedown", handleClick);
    }
    return () => document.removeEventListener("mousedown", handleClick);
  }, [profileOpen]);

  const locationName =
    authUser?.farmerInfo?.farmDistrict ||
    authUser?.farmerInfo?.farmRegion ||
    "Your Location";

  const statsCards = [
    {
      icon: <Truck className="text-green-700" />,
      title: "Bulk Orders",
      value: "3 pending orders",
    },
    {
      icon: <Box className="text-green-700" />,
      title: "Products",
      value: "12 listed products",
    },
    {
      icon: <ListOrdered className="text-green-700" />,
      title: "Orders",
      value: "5 new orders this week",
    },
  ];

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-white to-green-100">
      {/* Sidebar for md+ screens */}
      <div
        className="sticky top-0 h-screen min-h-screen flex-shrink-0 hidden md:block"
        style={{ backgroundColor: "#2d5016" }}
      >
        <FarmerSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>

      {/* Sidebar drawer for mobile */}
      <SidebarDrawer open={sidebarOpen} onClose={() => setSidebarOpen(false)}>
        <FarmerSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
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
          <button
            ref={avatarRef}
            className="flex items-center gap-2 focus:outline-none"
            onClick={() => setProfileOpen(!profileOpen)}
            title="View Profile"
          >
            <div className="w-8 h-8 rounded-full bg-green-700 flex items-center justify-center text-white font-bold text-sm shadow">
              {getInitials(authUser?.fullName)}
            </div>
          </button>
        </div>

        {/* Header for desktop */}
        <header className="hidden md:flex justify-between items-center p-6 pb-2 relative">
          <h1 className="text-2xl font-bold" style={{ color: "#2d5016" }}>
            Dashboard
          </h1>
          <div
            ref={avatarRef}
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => setProfileOpen(!profileOpen)}
          >
            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
              <User size={16} style={{ color: "#2d5016" }} />
            </div>
            <span className="font-medium">{authUser?.fullName || "User"}</span>
            <ChevronDown size={16} className="text-gray-500" />
          </div>
        </header>

        {/* Profile Dropdown */}
        {profileOpen && authUser && (
          <div
            ref={dropdownRef}
            className="absolute right-2 top-14 md:right-6 md:top-20 bg-white shadow-lg rounded-xl p-4 sm:p-6 w-72 sm:w-80 z-50 border border-green-100 max-w-[calc(100vw-16px)]"
          >
            <div className="flex flex-col items-center mb-4">
              <div className="w-16 h-16 rounded-full bg-green-700 flex items-center justify-center text-white font-bold text-xl mb-2">
                {getInitials(authUser?.fullName)}
              </div>
              <h3 className="font-bold text-green-900 text-lg mb-2 text-center">
                {authUser?.fullName || "Farmer"}
              </h3>
            </div>
            <div className="space-y-2 text-sm">
              <p>
                <strong className="text-green-800">Farm:</strong>{" "}
                {authUser.farmerInfo?.farmName || "N/A"}
              </p>
              <p>
                <strong className="text-green-800">District:</strong>{" "}
                {authUser.farmerInfo?.farmDistrict || "N/A"}
              </p>
              <p>
                <strong className="text-green-800">Region:</strong>{" "}
                {authUser.farmerInfo?.farmRegion || "N/A"}
              </p>
              <p>
                <strong className="text-green-800">Produce:</strong>{" "}
                {authUser.produceTypes?.join(", ") || "N/A"}
              </p>
              <p>
                <strong className="text-green-800">Momo:</strong>{" "}
                {authUser.farmerInfo?.paymentDetails?.momoName || "N/A"}
              </p>
              <p>
                <strong className="text-green-800">Number:</strong>{" "}
                {authUser.farmerInfo?.paymentDetails?.momoNumber || "N/A"}
              </p>
            </div>
          </div>
        )}

        {/* Main content with proper spacing and responsive layout */}
        <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 py-4 sm:py-6">
          {/* Welcome Section */}
          <div className="bg-white p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-lg border border-green-100 mb-6 sm:mb-8">
            <h2 className="text-lg sm:text-xl font-bold mb-2 text-green-900">
              Welcome back, {authUser?.fullName?.split(" ")[0] || "Farmer"}! 🌱
            </h2>
            <p className="text-gray-600 text-sm sm:text-base">
              Here's an overview of your farm activities and bulk orders.
            </p>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            {/* Main Section */}
            <div className="lg:col-span-2 space-y-4 sm:space-y-6">
              {/* Farm Image */}
              <div className="rounded-xl sm:rounded-2xl overflow-hidden shadow-lg border border-green-100">
                <img
                  src="/farm.jpg"
                  alt="Farm"
                  className="w-full h-48 sm:h-64 lg:h-72 object-cover"
                />
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 xs:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
                {statsCards.map((card, index) => (
                  <div
                    key={index}
                    className="bg-white p-3 sm:p-4 rounded-xl shadow-lg border border-green-100 flex items-center gap-3 sm:gap-4 hover:shadow-xl transition-all"
                  >
                    <div className="flex-shrink-0">{card.icon}</div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-green-900 text-sm sm:text-base">
                        {card.title}
                      </h3>
                      <p className="text-gray-600 text-xs sm:text-sm truncate">
                        {card.value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sidebar Widgets */}
            <div className="space-y-4 sm:space-y-6">
              {/* Weather Widget */}
              <div className="bg-white p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-lg border border-green-100">
                <h3 className="font-bold mb-3 sm:mb-4 text-green-900 text-sm sm:text-base">
                  Weather in {locationName}
                </h3>
                <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
                  <CloudSun
                    className="text-yellow-500 flex-shrink-0"
                    size={32}
                  />
                  <div>
                    <p className="text-lg sm:text-xl font-bold text-green-900">
                      28°C
                    </p>
                    <p className="text-gray-600 text-sm">Sunny</p>
                  </div>
                </div>
                <div className="flex flex-col xs:flex-row xs:justify-between gap-2 xs:gap-0 text-gray-600 text-xs sm:text-sm">
                  <div className="flex items-center gap-1">
                    <Thermometer size={14} /> Feels 30°C
                  </div>
                  <div className="flex items-center gap-1">
                    <Droplets size={14} /> 45% Humidity
                  </div>
                </div>
              </div>

              {/* Analytics Widget */}
              <div className="bg-white p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-lg border border-green-100">
                <h3 className="font-bold mb-3 sm:mb-4 text-green-900 text-sm sm:text-base">
                  Orders Trend
                </h3>
                <div className="h-24 sm:h-32 flex items-center justify-center text-gray-500">
                  <div className="flex flex-col items-center gap-2">
                    <BarChart2 size={32} className="text-green-700" />
                    <span className="text-xs sm:text-sm text-center">
                      Chart coming soon...
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
