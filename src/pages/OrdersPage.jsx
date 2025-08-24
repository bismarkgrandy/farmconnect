import React, { useEffect, useState } from "react";
import FarmerSidebar from "../components/FarmerSidebar.jsx";
import { useOrderStore } from "../store/useOrderStore.js";
import { useAuthStore } from "../store/useAuthStore.js";
import {
  Package,
  ShoppingCart,
  X,
  User,
  Phone,
  Mail,
  MessageSquare,
} from "lucide-react";
import { FaBars } from "react-icons/fa";
import { useChatUtils } from "../hooks/useChatUtils.js";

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

export default function OrdersPage() {
  const { authUser } = useAuthStore();
  const { orders, fetchOrders, loading } = useOrderStore();
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { startChatWithUser } = useChatUtils();

  // Fetch orders on mount
  useEffect(() => {
    if (authUser?._id) {
      console.log("authUser._id : ", authUser._id);
      fetchOrders(authUser._id);
    }
  }, [authUser, fetchOrders]);

  // Filter orders for this farmer
  const farmerOrders = (orders || []).filter((order) =>
    order.items.some((item) => item.farmer === authUser._id)
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-100">
      {/* Mobile Navbar */}
      <div className="lg:hidden bg-white shadow-md p-4 flex items-center justify-between">
        <button
          onClick={() => setSidebarOpen(true)}
          className="text-gray-600 hover:text-gray-800"
        >
          <FaBars size={24} />
        </button>
        <h1 className="text-xl font-bold text-green-900">My Orders</h1>
        <div className="w-6"></div> {/* Spacer for centering */}
      </div>

      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <div className="sticky top-0 h-screen min-h-screen flex-shrink-0 hidden lg:block">
          <FarmerSidebar activeTab="orders" />
        </div>

        {/* Mobile Sidebar Drawer */}
        <SidebarDrawer open={sidebarOpen} onClose={() => setSidebarOpen(false)}>
          <FarmerSidebar activeTab="orders" />
        </SidebarDrawer>

        {/* Main Content */}
        <div className="flex-1 p-4 lg:p-10">
          <div className="hidden lg:block mb-8">
            <h1 className="text-3xl font-extrabold text-green-900 mb-2 tracking-tight">
              My Orders
            </h1>
            <p className="text-gray-600 text-lg">
              View and manage all orders for your farm.
            </p>
          </div>

          {/* Orders List */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-green-100">
            {loading ? (
              <div className="text-center text-green-700 font-semibold py-10">
                Loading orders...
              </div>
            ) : farmerOrders.length === 0 ? (
              <div className="flex flex-col items-center py-16">
                <Package size={48} className="text-green-200 mb-4" />
                <h2 className="text-xl font-bold text-green-800 mb-2">
                  No Orders Yet
                </h2>
                <p className="text-gray-500">
                  You have not received any orders for your products yet.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {farmerOrders.map((order) => (
                  <li
                    key={order._id}
                    className="py-4 flex items-center justify-between hover:bg-green-50 rounded-lg cursor-pointer transition"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <div className="flex items-center gap-4">
                      <ShoppingCart size={28} className="text-green-700" />
                      <div>
                        <div className="font-semibold text-green-900">
                          Order #{order._id.slice(-6).toUpperCase()}
                        </div>
                        <div className="text-gray-500 text-sm">
                          Customer: {order.buyer?.fullName || "Unknown"}
                        </div>
                        <div className="text-gray-500 text-sm">
                          {order.items
                            .filter((item) => item.farmer === authUser._id)
                            .map((item) => item.productId?.name || "Product")
                            .join(", ")}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          order.status === "pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : order.status === "processing"
                            ? "bg-blue-100 text-blue-700"
                            : order.status === "delivered"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {order.status.charAt(0).toUpperCase() +
                          order.status.slice(1)}
                      </span>
                      <span className="text-gray-400 text-xs mt-1">
                        Payment: {order.paymentStatus}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Order Details Modal - Improved Design */}
          {selectedOrder && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              {/* Backdrop */}
              <div
                className="absolute inset-0 bg-black/20 backdrop-blur-sm"
                onClick={() => setSelectedOrder(null)}
              />

              {/* Modal Content */}
              <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative z-10 border border-green-100">
                {/* Header */}
                <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 rounded-t-3xl text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold">Order Details</h2>
                      <p className="text-green-100 text-sm mt-1">
                        Order #{selectedOrder._id.slice(-6).toUpperCase()}
                      </p>
                    </div>
                    <button
                      className="text-white hover:text-red-200 transition-colors p-2 hover:bg-white/10 rounded-full"
                      onClick={() => setSelectedOrder(null)}
                    >
                      <X size={24} />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  {/* Customer Information */}
                  <div className="mb-6 bg-gray-50 rounded-2xl p-4">
                    <h3 className="font-bold text-green-800 mb-3 flex items-center gap-2">
                      <User size={20} />
                      Customer Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center gap-3">
                        <div className="bg-green-100 p-2 rounded-full">
                          <User size={16} className="text-green-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">
                            Full Name
                          </p>
                          <p className="font-semibold text-gray-800">
                            {selectedOrder.buyer?.fullName || "Not provided"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-100 p-2 rounded-full">
                          <Phone size={16} className="text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">
                            Phone
                          </p>
                          <p className="font-semibold text-gray-800">
                            {selectedOrder.buyer?.phoneNumber || "Not provided"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 md:col-span-2">
                        <div className="bg-purple-100 p-2 rounded-full">
                          <Mail size={16} className="text-purple-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">
                            Email
                          </p>
                          <p className="font-semibold text-gray-800">
                            {selectedOrder.buyer?.email || "Not provided"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Order Status */}
                  <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-2xl p-4">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                        Order Status
                      </p>
                      <span
                        className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${
                          selectedOrder.status === "pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : selectedOrder.status === "processing"
                            ? "bg-blue-100 text-blue-700"
                            : selectedOrder.status === "delivered"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {selectedOrder.status.charAt(0).toUpperCase() +
                          selectedOrder.status.slice(1)}
                      </span>
                    </div>
                    <div className="bg-gray-50 rounded-2xl p-4">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                        Payment Status
                      </p>
                      <span
                        className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${
                          selectedOrder.paymentStatus === "paid"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {selectedOrder.paymentStatus.charAt(0).toUpperCase() +
                          selectedOrder.paymentStatus.slice(1)}
                      </span>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="mb-6">
                    <h3 className="font-bold text-green-800 mb-3 flex items-center gap-2">
                      <Package size={20} />
                      Order Items
                    </h3>
                    <div className="space-y-3">
                      {selectedOrder.items
                        .filter((item) => item.farmer === authUser._id)
                        .map((item, index) => (
                          <div
                            key={item.productId?._id || index}
                            className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow"
                          >
                            <div className="flex justify-between items-center">
                              <div>
                                <h4 className="font-semibold text-gray-800">
                                  {item.productId?.name || "Product"}
                                </h4>
                                <p className="text-gray-500 text-sm">
                                  Quantity: {item.quantity}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold text-green-600">
                                  ₵{item.price} each
                                </p>
                                <p className="text-gray-500 text-sm">
                                  Total: ₵
                                  {(item.quantity * item.price).toFixed(2)}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Order Total */}
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between items-center bg-green-50 rounded-xl p-4">
                      <span className="text-lg font-bold text-green-800">
                        Total Amount:
                      </span>
                      <span className="text-2xl font-bold text-green-600">
                        ₵
                        {selectedOrder.items
                          .filter((item) => item.farmer === authUser._id)
                          .reduce(
                            (sum, item) => sum + item.quantity * item.price,
                            0
                          )
                          .toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-6 flex gap-3">
                    <button
                      onClick={() =>
                        startChatWithUser(
                          selectedOrder.buyer?._id,
                          selectedOrder.buyer?.fullName
                        )
                      }
                      className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-3 px-4 rounded-xl hover:bg-green-700 transition-colors font-semibold"
                    >
                      <MessageSquare size={20} />
                      Chat Buyer
                    </button>
                  </div>

                  {/* Order Date */}
                  <div className="mt-4 text-center">
                    <p className="text-gray-500 text-sm">
                      Order placed on{" "}
                      {new Date(selectedOrder.createdAt).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
