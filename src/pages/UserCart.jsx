import React, { useEffect, useState } from "react";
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

function DeliveryInfoModal({
  isOpen,
  onClose,
  deliveryInfo,
  setDeliveryInfo,
  onSubmit,
  placingOrder,
}) {
  if (!isOpen) return null;

  return (
    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-4 sm:p-6 relative border border-green-100 mx-2">
      <button
        className="absolute top-3 right-3 text-gray-400 hover:text-green-700 text-2xl font-bold"
        onClick={onClose}
        aria-label="Close"
      >
        ×
      </button>
      <h2 className="text-xl sm:text-2xl font-bold text-green-900 mb-4">
        Delivery Information
      </h2>
      <form onSubmit={onSubmit} className="space-y-3">
        <input
          type="text"
          className="w-full border border-green-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
          placeholder="Full Name"
          value={deliveryInfo.fullName}
          onChange={(e) =>
            setDeliveryInfo((info) => ({
              ...info,
              fullName: e.target.value,
            }))
          }
          required
        />
        <input
          type="tel"
          className="w-full border border-green-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
          placeholder="Phone Number"
          value={deliveryInfo.phone}
          onChange={(e) =>
            setDeliveryInfo((info) => ({
              ...info,
              phone: e.target.value,
            }))
          }
          required
        />
        <input
          type="text"
          className="w-full border border-green-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
          placeholder="Address"
          value={deliveryInfo.address}
          onChange={(e) =>
            setDeliveryInfo((info) => ({
              ...info,
              address: e.target.value,
            }))
          }
          required
        />
        <input
          type="text"
          className="w-full border border-green-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
          placeholder="Location (City/Town/Village)"
          value={deliveryInfo.location}
          onChange={(e) =>
            setDeliveryInfo((info) => ({
              ...info,
              location: e.target.value,
            }))
          }
          required
        />
        <button
          type="submit"
          className="w-full bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-lg font-semibold transition disabled:opacity-60 mt-4"
          disabled={placingOrder}
        >
          {placingOrder ? "Placing Order..." : "Submit Order"}
        </button>
      </form>
    </div>
  );
}

const UserCart = () => {
  const { authUser } = useAuthStore();
  const [cartItems, setCartItems] = useState([]);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState("");
  const [orderError, setOrderError] = useState("");
  const [deliveryInfo, setDeliveryInfo] = useState({
    fullName: authUser?.fullName || "",
    phone: authUser?.phoneNumber || "",
    address: "",
    location: "",
  });
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [removingId, setRemovingId] = useState(null);
  const [clearing, setClearing] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fetchCart = async () => {
    setLoading(true);
    setErrMsg("");
    try {
      const res = await axiosInstance.get(`cart/${authUser._id}`);
      setCartItems(res.data);
    } catch (err) {
      console.error("Fetch cart error:", err);
      setErrMsg("Failed to load cart.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authUser?._id) fetchCart();
  }, [authUser?._id]);

  const handleUpdateQty = async (cartItemId, quantity) => {
    if (quantity < 1) return;
    setUpdatingId(cartItemId);
    setCartItems((prev) =>
      prev.map((item) =>
        item._id === cartItemId ? { ...item, quantity } : item
      )
    );
    try {
      await axiosInstance.patch(`cart/update/${authUser._id}/${cartItemId}`, {
        quantity,
      });
    } catch (err) {
      console.error("Update quantity error:", err);
      setErrMsg("Failed to update quantity.");
      fetchCart();
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemove = async (cartItemId) => {
    setRemovingId(cartItemId);
    try {
      await axiosInstance.delete(`cart/delete/${authUser._id}/${cartItemId}`);
      fetchCart();
    } catch (err) {
      console.error("Remove item error:", err);
      setErrMsg("Failed to remove item.");
    } finally {
      setRemovingId(null);
    }
  };

  const handleClearCart = async () => {
    setClearing(true);
    try {
      await axiosInstance.delete(`cart/delete/${authUser._id}`);
      fetchCart();
    } catch (err) {
      console.error("Clear cart error:", err);
      setErrMsg("Failed to clear cart.");
    } finally {
      setClearing(false);
    }
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    setPlacingOrder(true);
    setOrderError("");
    setOrderSuccess("");
    try {
      const res = await axiosInstance.post(
        `order/place-order/${authUser._id}`,
        { deliveryInfo }
      );
      // Redirect to Paystack payment page
      window.location.href = res.data.paystackUrl;
    } catch (err) {
      setOrderError(err.response?.data?.message || "Failed to place order.");
    } finally {
      setPlacingOrder(false);
    }
  };

  const total = cartItems.reduce(
    (sum, item) => sum + (item.product?.price || 0) * item.quantity,
    0
  );

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-white to-green-100">
      {/* Sidebar for md+ screens */}
      <div
        className="sticky top-0 h-screen min-h-screen flex-shrink-0 hidden md:block"
        style={{ backgroundColor: "#2d5016" }}
      >
        <UserSidebar activeTab="cart" />
      </div>

      {/* Sidebar drawer for mobile */}
      <SidebarDrawer open={sidebarOpen} onClose={() => setSidebarOpen(false)}>
        <UserSidebar activeTab="cart" />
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

        {/* Main Content */}
        <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 py-6 sm:py-8">
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-green-900 mb-2">
              Your Cart
            </h1>
            <p className="text-gray-600 text-sm sm:text-base">
              Review your selected items before checkout
            </p>
          </div>

          {/* Messages */}
          {errMsg && (
            <div className="mb-4 text-red-600 font-semibold">{errMsg}</div>
          )}
          {orderSuccess && (
            <div className="mb-4 text-green-700 font-semibold">
              {orderSuccess}
            </div>
          )}
          {orderError && (
            <div className="mb-4 text-red-600 font-semibold">{orderError}</div>
          )}

          <div className="bg-white rounded-2xl shadow-lg border border-green-100 p-3 sm:p-6">
            {loading ? (
              <div className="flex items-center justify-center text-green-700 text-lg min-h-[120px] sm:min-h-[200px]">
                Loading cart...
              </div>
            ) : cartItems.length === 0 ? (
              <div className="text-gray-500 text-center py-16">
                Your cart is empty.
              </div>
            ) : (
              <div className="relative">
                <div className="divide-y divide-green-50">
                  {cartItems.map((item) => (
                    <div
                      key={item._id}
                      className="flex flex-col sm:flex-row items-start sm:items-center gap-4 py-4 sm:py-6"
                    >
                      <img
                        src={item.product?.image || "/farmItem.jpg"}
                        alt={item.product?.name}
                        className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl border flex-shrink-0"
                      />

                      <div className="flex-1 w-full min-w-0">
                        <div className="font-bold text-green-900 text-lg mb-1 truncate">
                          {item.product?.name}
                        </div>
                        {item.product?.farmer?.fullName && (
                          <div className="text-gray-600 text-sm mb-1">
                            Farmer: {item.product.farmer.fullName}
                          </div>
                        )}
                        <div className="text-gray-500 text-sm mb-3">
                          ₵{item.product?.price} per{" "}
                          {item.product?.unit || "item"}
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="flex items-center gap-1">
                            <button
                              className="w-8 h-8 bg-green-100 text-green-900 rounded font-bold border border-green-200 hover:bg-green-200 transition disabled:opacity-50 flex items-center justify-center"
                              onClick={() =>
                                handleUpdateQty(item._id, item.quantity - 1)
                              }
                              disabled={
                                updatingId === item._id || item.quantity <= 1
                              }
                            >
                              -
                            </button>
                            <span className="px-3 py-1 font-semibold min-w-[40px] text-center">
                              {item.quantity}
                            </span>
                            <button
                              className="w-8 h-8 bg-green-100 text-green-900 rounded font-bold border border-green-200 hover:bg-green-200 transition disabled:opacity-50 flex items-center justify-center"
                              onClick={() =>
                                handleUpdateQty(item._id, item.quantity + 1)
                              }
                              disabled={updatingId === item._id}
                            >
                              +
                            </button>
                          </div>

                          <button
                            className="px-3 py-1 bg-red-100 text-red-700 rounded font-semibold border border-red-200 hover:bg-red-200 transition disabled:opacity-50 text-sm"
                            onClick={() => handleRemove(item._id)}
                            disabled={removingId === item._id}
                          >
                            {removingId === item._id ? "Removing..." : "Remove"}
                          </button>
                        </div>
                      </div>

                      <div className="font-bold text-green-900 text-lg sm:text-xl min-w-[80px] text-right">
                        ₵
                        {((item.product?.price || 0) * item.quantity).toFixed(
                          2
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Cart Summary */}
                <div className="border-t border-green-100 pt-6 mt-6">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-xl sm:text-2xl font-bold text-green-900">
                      Total: ₵{total.toFixed(2)}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                      <button
                        className="bg-green-700 hover:bg-green-800 text-white px-6 py-2 rounded-lg font-semibold transition disabled:opacity-60 w-full sm:w-auto"
                        onClick={() => setShowOrderModal(true)}
                        disabled={placingOrder}
                      >
                        Place Order
                      </button>
                      <button
                        className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-semibold transition disabled:opacity-60 w-full sm:w-auto"
                        onClick={handleClearCart}
                        disabled={clearing}
                      >
                        {clearing ? "Clearing..." : "Clear Cart"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Delivery Info Modal (centered, scrollable) */}
                {showOrderModal && (
                  <div className="fixed inset-0 z-40 flex items-center justify-center bg-white/80 px-2 overflow-y-auto py-8">
                    <DeliveryInfoModal
                      isOpen={showOrderModal}
                      onClose={() => setShowOrderModal(false)}
                      deliveryInfo={deliveryInfo}
                      setDeliveryInfo={setDeliveryInfo}
                      onSubmit={handleOrderSubmit}
                      placingOrder={placingOrder}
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
};

export default UserCart;
