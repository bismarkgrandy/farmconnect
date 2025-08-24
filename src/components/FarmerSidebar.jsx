import { useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import {
  LayoutDashboard,
  Box,
  ListOrdered,
  MessageSquare,
  Truck,
  LogOut,
} from "lucide-react";

export default function FarmerSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuthStore();

  // Determine active tab based on current route
  const getActiveTab = () => {
    const path = location.pathname;
    if (path.includes("/farmer/products")) return "products";
    if (path.includes("/farmer/orders")) return "orders";
    if (path.includes("/farmer/bulk-order")) return "bulk-order";
    return "dashboard"; // default to dashboard
  };

  const activeTab = getActiveTab();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div
      className="w-full md:w-64 p-4 bg-white shadow-md flex-shrink-0 flex flex-col h-screen"
      style={{ backgroundColor: "#2d5016" }}
    >
      <div className="flex items-center gap-2 mb-8 p-2">
        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-white">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: "#4a7c59" }}
          ></div>
        </div>
        <span className="text-xl font-bold text-white">FarmConnect</span>
      </div>

      <nav className="space-y-1 flex-grow">
        <button
          onClick={() => navigate("/farmer/dashboard")}
          className={`flex items-center w-full p-3 rounded-lg text-left transition-colors ${
            activeTab === "dashboard"
              ? "bg-white text-green-800"
              : "text-white hover:bg-green-700"
          }`}
        >
          <LayoutDashboard className="mr-3" size={18} />
          Dashboard
        </button>

        <button
          onClick={() => navigate("/farmer/products")}
          className={`flex items-center w-full p-3 rounded-lg text-left transition-colors ${
            activeTab === "products"
              ? "bg-white text-green-800"
              : "text-white hover:bg-green-700"
          }`}
        >
          <Box className="mr-3" size={18} />
          Products
        </button>

        <button
          onClick={() => navigate("/farmer/orders")}
          className={`flex items-center w-full p-3 rounded-lg text-left transition-colors ${
            activeTab === "orders"
              ? "bg-white text-green-800"
              : "text-white hover:bg-green-700"
          }`}
        >
          <ListOrdered className="mr-3" size={18} />
          Orders
        </button>

        <button
          onClick={() => navigate("/chat")}
          className={`flex items-center w-full p-3 rounded-lg text-left transition-colors ${
            location.pathname === "/chat"
              ? "bg-white text-green-800"
              : "text-white hover:bg-green-700"
          }`}
        >
          <MessageSquare className="mr-3" size={18} />
          Chat
        </button>

        <button
          onClick={() => navigate("/farmer/bulk-order")}
          className={`flex items-center w-full p-3 rounded-lg text-left transition-colors ${
            activeTab === "bulk-order"
              ? "bg-white text-green-800"
              : "text-white hover:bg-green-700"
          }`}
        >
          <Truck className="mr-3" size={18} />
          Bulk Order
        </button>
      </nav>

      <button
        onClick={handleLogout}
        className="flex items-center w-full p-3 rounded-lg text-left transition-colors text-white hover:bg-green-700 mt-4"
      >
        <LogOut className="mr-3" size={18} />
        Logout
      </button>
    </div>
  );
}
