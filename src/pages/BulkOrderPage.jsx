import React, { useEffect, useState } from "react";
import FarmerSidebar from "../components/FarmerSidebar.jsx";
import { useBulkOrderStore } from "../store/useBulkOrderStore.js";
import { useAuthStore } from "../store/useAuthStore.js";
import { X, Package, Users, MapPin, Calendar, DollarSign } from "lucide-react";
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

export default function BulkOrderPage() {
  const { authUser } = useAuthStore();
  const { bulkOrders, fetchFarmerBulkOrders, createBulkOrder, loading } =
    useBulkOrderStore();
  const [form, setForm] = useState({
    product: "",
    targetLocation: "",
    price: "",
    targetQuantity: "",
    deliveryDate: "",
  });
  const [modalOrder, setModalOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (authUser?._id) fetchFarmerBulkOrders(authUser._id);
  }, [authUser, fetchFarmerBulkOrders]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createBulkOrder({ ...form, farmerId: authUser._id });
      setForm({
        product: "",
        targetLocation: "",
        price: "",
        targetQuantity: "",
        deliveryDate: "",
      });
      fetchFarmerBulkOrders(authUser._id);
    } catch (err) {
      // handle error (toast, etc)
    }
    setSubmitting(false);
  };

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
        <h1 className="text-xl font-bold text-green-900">Bulk Orders</h1>
        <div className="w-6"></div> {/* Spacer for centering */}
      </div>

      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <div className="sticky top-0 h-screen min-h-screen flex-shrink-0 hidden lg:block">
          <FarmerSidebar activeTab="bulk-orders" />
        </div>

        {/* Mobile Sidebar Drawer */}
        <SidebarDrawer open={sidebarOpen} onClose={() => setSidebarOpen(false)}>
          <FarmerSidebar activeTab="bulk-orders" />
        </SidebarDrawer>

        {/* Main Content */}
        <div className="flex-1 p-4 lg:p-10">
          <div className="hidden lg:block mb-8">
            <h1 className="text-3xl font-extrabold text-green-900 mb-2 tracking-tight">
              Bulk Orders
            </h1>
            <p className="text-gray-600 text-lg">
              Create and manage bulk orders for your farm products.
            </p>
          </div>

          {/* Bulk Order Form */}
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl shadow-lg p-6 border border-green-100 mb-10 grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            <div>
              <label className="block text-green-900 font-semibold mb-2">
                Product
              </label>
              <input
                name="product"
                value={form.product}
                onChange={handleChange}
                required
                placeholder="e.g., Tomatoes, Rice, Maize"
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-green-900 font-semibold mb-2">
                Target Location
              </label>
              <input
                name="targetLocation"
                value={form.targetLocation}
                onChange={handleChange}
                required
                placeholder="e.g., Accra, Kumasi, Tamale"
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-green-900 font-semibold mb-2">
                Price per kg (₵)
              </label>
              <input
                name="price"
                type="number"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                required
                placeholder="0.00"
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-green-900 font-semibold mb-2">
                Target Quantity (kg)
              </label>
              <input
                name="targetQuantity"
                type="number"
                value={form.targetQuantity}
                onChange={handleChange}
                required
                placeholder="100"
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-green-900 font-semibold mb-2">
                Delivery Date
              </label>
              <input
                name="deliveryDate"
                type="date"
                value={form.deliveryDate}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={submitting}
                className="bg-green-700 text-white px-6 py-3 rounded-lg font-bold hover:bg-green-800 disabled:bg-green-400 transition-colors w-full"
              >
                {submitting ? "Creating..." : "Create Bulk Order"}
              </button>
            </div>
          </form>

          {/* Farmer's Bulk Orders */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-green-100">
            <h2 className="text-xl font-bold text-green-900 mb-4">
              Your Bulk Orders
            </h2>
            {loading ? (
              <div className="text-center text-green-700 font-semibold py-10">
                Loading...
              </div>
            ) : bulkOrders.length === 0 ? (
              <div className="flex flex-col items-center py-16">
                <Package size={48} className="text-green-200 mb-4" />
                <h2 className="text-xl font-bold text-green-800 mb-2">
                  No Bulk Orders Yet
                </h2>
                <p className="text-gray-500">
                  You have not created any bulk orders yet.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {bulkOrders.map((order) => (
                  <li
                    key={order._id}
                    className="py-4 flex items-center justify-between hover:bg-green-50 rounded-lg cursor-pointer transition"
                    onClick={() => setModalOrder(order)}
                  >
                    <div className="flex items-center gap-4">
                      <Package size={28} className="text-green-700" />
                      <div>
                        <div className="font-semibold text-green-900">
                          {order.product}
                        </div>
                        <div className="text-gray-500 text-sm">
                          Target: {order.targetQuantity}kg @ ₵{order.price} |
                          Location: {order.targetLocation}
                        </div>
                        <div className="text-gray-400 text-xs">
                          Participants: {order.participants?.length || 0}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          order.status === "fulfilled"
                            ? "bg-green-100 text-green-700"
                            : order.status === "active"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {order.status
                          ? order.status.charAt(0).toUpperCase() +
                            order.status.slice(1)
                          : "Open"}
                      </span>
                      <span className="text-gray-400 text-xs mt-1">
                        Delivery: {order.deliveryDate?.slice(0, 10)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Bulk Order Details Modal - Improved Design */}
          {modalOrder && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              {/* Backdrop */}
              <div
                className="absolute inset-0 bg-black/20 backdrop-blur-sm"
                onClick={() => setModalOrder(null)}
              />

              {/* Modal Content */}
              <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative z-10 border border-green-100">
                {/* Header */}
                <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 rounded-t-3xl text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold">Bulk Order Details</h2>
                      <p className="text-green-100 text-sm mt-1">
                        {modalOrder.product}
                      </p>
                    </div>
                    <button
                      className="text-white hover:text-red-200 transition-colors p-2 hover:bg-white/10 rounded-full"
                      onClick={() => setModalOrder(null)}
                    >
                      <X size={24} />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  {/* Order Summary */}
                  <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-2xl p-4">
                      <div className="flex items-center gap-3">
                        <div className="bg-green-100 p-2 rounded-full">
                          <Package size={16} className="text-green-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">
                            Product
                          </p>
                          <p className="font-semibold text-gray-800">
                            {modalOrder.product}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-2xl p-4">
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-100 p-2 rounded-full">
                          <MapPin size={16} className="text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">
                            Target Location
                          </p>
                          <p className="font-semibold text-gray-800">
                            {modalOrder.targetLocation}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-2xl p-4">
                      <div className="flex items-center gap-3">
                        <div className="bg-purple-100 p-2 rounded-full">
                          <DollarSign size={16} className="text-purple-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">
                            Price per kg
                          </p>
                          <p className="font-semibold text-gray-800">
                            ₵{modalOrder.price}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-2xl p-4">
                      <div className="flex items-center gap-3">
                        <div className="bg-orange-100 p-2 rounded-full">
                          <Calendar size={16} className="text-orange-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">
                            Delivery Date
                          </p>
                          <p className="font-semibold text-gray-800">
                            {new Date(
                              modalOrder.deliveryDate
                            ).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Status and Quantity */}
                  <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-gray-50 rounded-2xl p-4">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                        Order Status
                      </p>
                      <span
                        className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${
                          modalOrder.status === "fulfilled"
                            ? "bg-green-100 text-green-700"
                            : modalOrder.status === "active"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {modalOrder.status
                          ? modalOrder.status.charAt(0).toUpperCase() +
                            modalOrder.status.slice(1)
                          : "Open"}
                      </span>
                    </div>
                    <div className="bg-gray-50 rounded-2xl p-4">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                        Target Quantity
                      </p>
                      <p className="font-semibold text-gray-800">
                        {modalOrder.targetQuantity} kg
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded-2xl p-4">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                        Participants
                      </p>
                      <p className="font-semibold text-gray-800">
                        {modalOrder.participants?.length || 0}
                      </p>
                    </div>
                  </div>

                  {/* Participants List */}
                  <div className="mb-6">
                    <h3 className="font-bold text-green-800 mb-3 flex items-center gap-2">
                      <Users size={20} />
                      Participants
                    </h3>
                    {modalOrder.participants?.length > 0 ? (
                      <div className="space-y-3 max-h-40 overflow-y-auto">
                        {modalOrder.participants.map((participant, idx) => (
                          <div
                            key={idx}
                            className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow"
                          >
                            <div className="flex justify-between items-center">
                              <div>
                                <h4 className="font-semibold text-gray-800">
                                  {participant.user &&
                                  typeof participant.user === "object"
                                    ? `${
                                        participant.user.fullName || "Unknown"
                                      } (${
                                        participant.user.phoneNumber || "N/A"
                                      })`
                                    : `User: ${participant.user}`}
                                </h4>
                                <p className="text-gray-500 text-sm">
                                  Quantity: {participant.quantity} kg
                                </p>
                              </div>
                              <div className="text-right">
                                <span
                                  className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                                    participant.paid
                                      ? "bg-green-100 text-green-700"
                                      : "bg-yellow-100 text-yellow-700"
                                  }`}
                                >
                                  {participant.paid ? "Paid" : "Unpaid"}
                                </span>
                                <p className="text-gray-500 text-sm mt-1">
                                  Total: ₵
                                  {(
                                    participant.quantity * modalOrder.price
                                  ).toFixed(2)}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Users
                          size={48}
                          className="text-gray-300 mx-auto mb-2"
                        />
                        <p className="text-gray-500">No participants yet</p>
                      </div>
                    )}
                  </div>

                  {/* Order Totals */}
                  <div className="border-t border-gray-200 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-green-50 rounded-xl p-4">
                        <p className="text-green-700 font-semibold mb-1">
                          Total Committed Quantity
                        </p>
                        <p className="text-2xl font-bold text-green-600">
                          {modalOrder.participants?.reduce(
                            (sum, p) => sum + (p.quantity || 0),
                            0
                          ) || 0}{" "}
                          kg
                        </p>
                      </div>
                      <div className="bg-green-50 rounded-xl p-4">
                        <p className="text-green-700 font-semibold mb-1">
                          Total Revenue
                        </p>
                        <p className="text-2xl font-bold text-green-600">
                          ₵
                          {(
                            modalOrder.participants?.reduce(
                              (sum, p) =>
                                sum + (p.quantity || 0) * modalOrder.price,
                              0
                            ) || 0
                          ).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                      <span>Progress</span>
                      <span>
                        {Math.min(
                          100,
                          Math.round(
                            ((modalOrder.participants?.reduce(
                              (sum, p) => sum + (p.quantity || 0),
                              0
                            ) || 0) /
                              modalOrder.targetQuantity) *
                              100
                          )
                        )}
                        %
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(
                            100,
                            ((modalOrder.participants?.reduce(
                              (sum, p) => sum + (p.quantity || 0),
                              0
                            ) || 0) /
                              modalOrder.targetQuantity) *
                              100
                          )}%`,
                        }}
                      ></div>
                    </div>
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
