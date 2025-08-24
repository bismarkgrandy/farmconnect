import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogOut,
  ShoppingCart,
  Package,
  Home,
  List,
  Users,
  MessageSquare,
} from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

const UserSidebar = ({ activeTab }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuthStore();

  const handleNavigation = (path, tabName) => {
    navigate(path);
    setIsSidebarOpen(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      // handle error
    }
  };

  return (
    <div
      className="w-64 min-h-screen p-4 bg-white shadow-md flex flex-col"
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

      <nav className="space-y-1 flex-1">
        <button
          onClick={() => handleNavigation("/user/dashboard", "dashboard")}
          className={`flex items-center w-full p-3 rounded-lg text-left transition-colors ${
            activeTab === "dashboard"
              ? "bg-white text-green-800"
              : "text-white hover:bg-green-700"
          }`}
        >
          <Home className="mr-3" size={16} /> Dashboard
        </button>
        <button
          onClick={() => handleNavigation("/user/products", "products")}
          className={`flex items-center w-full p-3 rounded-lg text-left transition-colors ${
            activeTab === "products"
              ? "bg-white text-green-800"
              : "text-white hover:bg-green-700"
          }`}
        >
          <Package className="mr-3" size={16} /> Products
        </button>
        <button
          onClick={() => handleNavigation("/user/cart", "cart")}
          className={`flex items-center w-full p-3 rounded-lg text-left transition-colors ${
            activeTab === "cart"
              ? "bg-white text-green-800"
              : "text-white hover:bg-green-700"
          }`}
        >
          <ShoppingCart className="mr-3" size={16} /> Cart
        </button>
        <button
          onClick={() => handleNavigation("/user/orders", "orders")}
          className={`flex items-center w-full p-3 rounded-lg text-left transition-colors ${
            activeTab === "orders"
              ? "bg-white text-green-800"
              : "text-white hover:bg-green-700"
          }`}
        >
          <List className="mr-3" size={16} /> Orders
        </button>
        <button
          onClick={() => handleNavigation("/user/bulk-order", "bulk-order")}
          className={`flex items-center w-full p-3 rounded-lg text-left transition-colors ${
            activeTab === "bulk-order"
              ? "bg-white text-green-800"
              : "text-white hover:bg-green-700"
          }`}
        >
          <Users className="mr-3" size={16} /> Bulk Order
        </button>
        <button
          onClick={() => handleNavigation("/chat", "chat")}
          className={`flex items-center w-full p-3 rounded-lg text-left transition-colors ${
            activeTab === "chat"
              ? "bg-white text-green-800"
              : "text-white hover:bg-green-700"
          }`}
        >
          <MessageSquare className="mr-3" size={16} /> Chat
        </button>
      </nav>

      <div className="mt-auto pt-4 border-t border-green-600">
        <button
          onClick={handleLogout}
          className="flex items-center w-full p-3 rounded-lg text-left transition-colors text-white hover:bg-red-600"
        >
          <LogOut className="mr-3" size={16} /> Logout
        </button>
      </div>
    </div>
  );
};

export default UserSidebar;
