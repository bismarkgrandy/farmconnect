// import React, { useEffect, useState } from "react";
// import { useAuthStore } from "../store/useAuthStore.js";
// import UserSidebar from "../components/UserSidebar.jsx";
// import { axiosInstance } from "../lib/axios.js";
// import { FaBars } from "react-icons/fa";

// function SidebarDrawer({ open, onClose, children }) {
//   if (!open) return null;
//   return (
//     <div className="fixed inset-0 z-50 flex">
//       <div className="fixed inset-0 bg-black bg-opacity-30" onClick={onClose} />
//       <div className="relative z-10 w-64 max-w-full h-full bg-[#2d5016] shadow-xl animate-slideInLeft">
//         <button
//           className="absolute top-3 right-3 text-white text-2xl font-bold focus:outline-none"
//           onClick={onClose}
//           aria-label="Close sidebar"
//         >
//           ×
//         </button>
//         {children}
//       </div>
//     </div>
//   );
// }

// const UserOrder = () => {
//   const { authUser } = useAuthStore();
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [orders, setOrders] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [selectedOrder, setSelectedOrder] = useState(null);
//   const [showModal, setShowModal] = useState(false);

//   useEffect(() => {
//     const fetchOrders = async () => {
//       setLoading(true);
//       setError("");
//       try {
//         const res = await axiosInstance.get(
//           `order/buyer-orders/${authUser._id}`
//         );
//         setOrders(res.data.orders || []);
//       } catch (err) {
//         setError("Failed to load orders.");
//       } finally {
//         setLoading(false);
//       }
//     };
//     if (authUser?._id) fetchOrders();
//   }, [authUser?._id]);

//   return (
//     <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-white to-green-100">
//       {/* Sidebar for md+ screens */}
//       <div
//         className="sticky top-0 h-screen min-h-screen flex-shrink-0 hidden md:block"
//         style={{ backgroundColor: "#2d5016" }}
//       >
//         <UserSidebar activeTab="orders" />
//       </div>

//       {/* Sidebar drawer for mobile */}
//       <SidebarDrawer open={sidebarOpen} onClose={() => setSidebarOpen(false)}>
//         <UserSidebar activeTab="orders" />
//       </SidebarDrawer>

//       {/* Top navbar for mobile - matches UserProducts */}
//       <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#2d5016] sticky top-0 z-30">
//         <button
//           className="text-white text-2xl focus:outline-none"
//           onClick={() => setSidebarOpen(true)}
//           aria-label="Open sidebar"
//         >
//           <FaBars />
//         </button>
//         <span className="text-white font-bold text-lg">FarmConnect</span>
//         <span className="w-8" />
//       </div>

//       <div className="flex-1 flex flex-col min-h-screen relative overflow-x-hidden">
//         <div className="w-full max-w-4xl mx-auto px-2 sm:px-4 py-8">
//           <h1 className="text-2xl sm:text-3xl font-extrabold text-green-900 mb-6">
//             My Orders
//           </h1>
//           {error && (
//             <div className="mb-4 text-red-600 font-semibold">{error}</div>
//           )}
//           {loading ? (
//             <div className="flex items-center justify-center text-green-700 text-lg min-h-[120px]">
//               Loading orders...
//             </div>
//           ) : orders.length === 0 ? (
//             <div className="text-gray-500 text-center py-16">
//               You have no orders yet.
//             </div>
//           ) : (
//             <div className="bg-white rounded-2xl shadow-lg border border-green-100 p-4 sm:p-6">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 {orders.map((order) => (
//                   <div
//                     key={order._id}
//                     className="group bg-gradient-to-br from-green-50 to-white border border-green-100 rounded-xl shadow hover:shadow-lg transition cursor-pointer p-5 flex flex-col gap-2 relative"
//                     onClick={() => {
//                       setSelectedOrder(order);
//                       setShowModal(true);
//                     }}
//                   >
//                     <div className="flex items-center justify-between mb-2">
//                       <div className="font-bold text-green-900 text-lg">
//                         Order #{order._id.slice(-6).toUpperCase()}
//                       </div>
//                       <div className="text-xs text-gray-400">
//                         {new Date(order.createdAt).toLocaleDateString()}
//                       </div>
//                     </div>
//                     <div className="flex items-center gap-2 mb-1">
//                       <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-800 font-semibold">
//                         {order.status.charAt(0).toUpperCase() +
//                           order.status.slice(1)}
//                       </span>
//                       <span
//                         className={`text-xs px-2 py-1 rounded font-semibold ${
//                           order.paymentStatus === "paid"
//                             ? "bg-green-200 text-green-900"
//                             : "bg-red-100 text-red-700"
//                         }`}
//                       >
//                         {order.paymentStatus.charAt(0).toUpperCase() +
//                           order.paymentStatus.slice(1)}
//                       </span>
//                     </div>
//                     <div className="flex items-center justify-between">
//                       <div className="text-gray-700 text-sm">
//                         {order.items.length} item
//                         {order.items.length > 1 ? "s" : ""}
//                       </div>
//                       <div className="text-green-900 font-bold text-lg">
//                         ₵{order.totalAmount?.toFixed(2)}
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}
//         </div>

//         {/* Modal for order details */}
//         {showModal && selectedOrder && (
//           <div className="absolute left-0 right-0 top-0 flex justify-center items-start z-50 min-h-screen pointer-events-none">
//             <div className="relative w-full max-w-lg mt-16 pointer-events-auto">
//               <div className="bg-white rounded-2xl shadow-2xl border border-green-100 p-6 animate-fadeIn">
//                 <button
//                   className="absolute top-3 right-3 text-gray-400 hover:text-green-700 text-2xl font-bold"
//                   onClick={() => setShowModal(false)}
//                   aria-label="Close"
//                 >
//                   ×
//                 </button>
//                 <h2 className="text-xl font-bold text-green-900 mb-2">
//                   Order Details
//                 </h2>
//                 <div className="mb-2 text-gray-700 text-sm">
//                   <span className="font-semibold">Order ID:</span>{" "}
//                   {selectedOrder._id}
//                 </div>
//                 <div className="mb-2 text-gray-700 text-sm">
//                   <span className="font-semibold">Placed:</span>{" "}
//                   {new Date(selectedOrder.createdAt).toLocaleString()}
//                 </div>
//                 <div className="mb-2 text-gray-700 text-sm">
//                   <span className="font-semibold">Status:</span>{" "}
//                   {selectedOrder.status}
//                 </div>
//                 <div className="mb-2 text-gray-700 text-sm">
//                   <span className="font-semibold">Payment:</span>{" "}
//                   {selectedOrder.paymentStatus}
//                 </div>
//                 <div className="mb-2 text-gray-700 text-sm">
//                   <span className="font-semibold">Total:</span> ₵
//                   {selectedOrder.totalAmount?.toFixed(2)}
//                 </div>
//                 {selectedOrder.deliveryInfo && (
//                   <div className="mb-2 text-gray-700 text-sm">
//                     <span className="font-semibold">Delivery Info:</span>
//                     <div className="ml-2">
//                       <div>Name: {selectedOrder.deliveryInfo.fullName}</div>
//                       <div>Phone: {selectedOrder.deliveryInfo.phone}</div>
//                       <div>Address: {selectedOrder.deliveryInfo.address}</div>
//                       <div>Location: {selectedOrder.deliveryInfo.location}</div>
//                     </div>
//                   </div>
//                 )}
//                 <div className="mt-4">
//                   <div className="font-semibold text-green-900 mb-2">
//                     Items:
//                   </div>
//                   <div className="divide-y divide-green-50">
//                     {selectedOrder.items.map((item, idx) => (
//                       <div
//                         key={item.productId?._id || idx}
//                         className="py-2 flex items-center gap-3"
//                       >
//                         <div className="flex-1">
//                           <div className="font-bold text-green-900">
//                             {item.productId?.name || "Product"}
//                           </div>
//                           <div className="text-gray-500 text-xs">
//                             Farmer: {item.productId?.farmer?.fullName || "-"}
//                           </div>
//                           <div className="text-gray-700 text-sm">
//                             Price: ₵{item.price} x {item.quantity}
//                           </div>
//                         </div>
//                         <div className="font-bold text-green-900 text-lg min-w-[80px] text-right">
//                           ₵{(item.price * item.quantity).toFixed(2)}
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default UserOrder;

import React, { useEffect, useState } from "react";
import { useAuthStore } from "../store/useAuthStore.js";
import UserSidebar from "../components/UserSidebar.jsx";
import { axiosInstance } from "../lib/axios.js";
import { MessageSquare } from "lucide-react";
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

function OrderDetailModal({ order, onClose }) {
  const { startChatWithUser } = useChatUtils();

  if (!order) return null;

  // Group items by farmer to show chat buttons per farmer
  const itemsByFarmer = order.items.reduce((acc, item) => {
    const farmerId = item.productId?.farmer?._id;
    const farmerName = item.productId?.farmer?.fullName;

    if (farmerId) {
      if (!acc[farmerId]) {
        acc[farmerId] = {
          farmer: { _id: farmerId, fullName: farmerName },
          items: [],
        };
      }
      acc[farmerId].items.push(item);
    }

    return acc;
  }, {});

  return (
    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-4 sm:p-6 relative border border-green-100 mx-2">
      <button
        className="absolute top-3 right-3 text-gray-400 hover:text-green-700 text-2xl font-bold"
        onClick={onClose}
        aria-label="Close"
      >
        ×
      </button>
      <h2 className="text-xl sm:text-2xl font-bold text-green-900 mb-4">
        Order Details
      </h2>
      <div className="space-y-3 mb-4">
        <div className="text-gray-700 text-sm">
          <span className="font-semibold">Order ID:</span> #
          {order._id.slice(-6).toUpperCase()}
        </div>
        <div className="text-gray-700 text-sm">
          <span className="font-semibold">Placed:</span>{" "}
          {new Date(order.createdAt).toLocaleString()}
        </div>
        <div className="flex gap-2 flex-wrap">
          <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-800 font-semibold">
            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
          </span>
          <span
            className={`text-xs px-2 py-1 rounded font-semibold ${
              order.paymentStatus === "paid"
                ? "bg-green-200 text-green-900"
                : "bg-red-100 text-red-700"
            }`}
          >
            {order.paymentStatus.charAt(0).toUpperCase() +
              order.paymentStatus.slice(1)}
          </span>
        </div>
        <div className="text-green-900 font-bold text-xl">
          Total: ₵{order.totalAmount?.toFixed(2)}
        </div>
      </div>

      {order.deliveryInfo && (
        <div className="bg-green-50 rounded-lg p-3 mb-4 border border-green-100">
          <div className="font-semibold text-green-900 mb-2">Delivery Info</div>
          <div className="space-y-1 text-sm text-gray-700">
            <div>Name: {order.deliveryInfo.fullName}</div>
            <div>Phone: {order.deliveryInfo.phone}</div>
            <div>Address: {order.deliveryInfo.address}</div>
            <div>Location: {order.deliveryInfo.location}</div>
          </div>
        </div>
      )}

      <div className="mt-4">
        <div className="font-semibold text-green-900 mb-3">
          Items ({order.items.length})
        </div>
        <div className="space-y-4 max-h-60 overflow-y-auto">
          {Object.values(itemsByFarmer).map((farmerGroup, groupIdx) => (
            <div
              key={groupIdx}
              className="bg-gray-50 rounded-lg p-3 border border-gray-200"
            >
              {/* Farmer Header */}
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-300">
                <div className="font-semibold text-green-800">
                  Farmer: {farmerGroup.farmer.fullName || "N/A"}
                </div>
                <button
                  onClick={() =>
                    startChatWithUser(
                      farmerGroup.farmer._id,
                      farmerGroup.farmer.fullName
                    )
                  }
                  className="flex items-center gap-1 bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                >
                  <MessageSquare size={14} />
                  Chat Farmer
                </button>
              </div>

              {/* Farmer's Items */}
              <div className="space-y-2">
                {farmerGroup.items.map((item, idx) => (
                  <div
                    key={item.productId?._id || idx}
                    className="flex items-start gap-3 p-2 bg-white rounded border border-gray-100"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-green-900 truncate">
                        {item.productId?.name || "Product"}
                      </div>
                      <div className="text-gray-700 text-sm mt-1">
                        ₵{item.price} × {item.quantity}
                      </div>
                    </div>
                    <div className="font-bold text-green-900 text-sm whitespace-nowrap">
                      ₵{(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const UserOrder = () => {
  const { authUser } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axiosInstance.get(
          `order/buyer-orders/${authUser._id}`
        );
        setOrders(res.data.orders || []);
      } catch (err) {
        setError("Failed to load orders.");
      } finally {
        setLoading(false);
      }
    };
    if (authUser?._id) fetchOrders();
  }, [authUser?._id]);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-white to-green-100">
      {/* Sidebar for md+ screens */}
      <div
        className="sticky top-0 h-screen min-h-screen flex-shrink-0 hidden md:block"
        style={{ backgroundColor: "#2d5016" }}
      >
        <UserSidebar activeTab="orders" />
      </div>

      {/* Sidebar drawer for mobile */}
      <SidebarDrawer open={sidebarOpen} onClose={() => setSidebarOpen(false)}>
        <UserSidebar activeTab="orders" />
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
              My Orders
            </h1>
            <p className="text-gray-600 text-sm sm:text-base">
              Track and manage your farm product orders
            </p>
          </div>

          {error && (
            <div className="mb-4 text-red-600 font-semibold">{error}</div>
          )}

          <div className="bg-white rounded-2xl shadow-lg border border-green-100 p-3 sm:p-6">
            {loading ? (
              <div className="flex items-center justify-center text-green-700 text-lg min-h-[120px] sm:min-h-[200px]">
                Loading orders...
              </div>
            ) : orders.length === 0 ? (
              <div className="text-gray-500 text-center py-16">
                You have no orders yet.
              </div>
            ) : (
              <div className="relative">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {orders.map((order) => (
                    <div
                      key={order._id}
                      className="group bg-gradient-to-br from-green-50 to-white border border-green-100 rounded-xl shadow hover:shadow-lg transition cursor-pointer p-4 sm:p-5 flex flex-col gap-3 relative"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="font-bold text-green-900 text-base sm:text-lg">
                          Order #{order._id.slice(-6).toUpperCase()}
                        </div>
                        <div className="text-xs text-gray-400 whitespace-nowrap ml-2">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-2">
                        <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-800 font-semibold">
                          {order.status.charAt(0).toUpperCase() +
                            order.status.slice(1)}
                        </span>
                        <span
                          className={`text-xs px-2 py-1 rounded font-semibold ${
                            order.paymentStatus === "paid"
                              ? "bg-green-200 text-green-900"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {order.paymentStatus.charAt(0).toUpperCase() +
                            order.paymentStatus.slice(1)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between mt-auto">
                        <div className="text-gray-700 text-sm">
                          {order.items.length} item
                          {order.items.length > 1 ? "s" : ""}
                        </div>
                        <div className="text-green-900 font-bold text-lg">
                          ₵{order.totalAmount?.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Modal for order details (centered, scrollable) */}
                {selectedOrder && (
                  <div className="fixed inset-0 z-40 flex items-center justify-center bg-white/80 px-2 overflow-y-auto py-8">
                    <OrderDetailModal
                      order={selectedOrder}
                      onClose={() => setSelectedOrder(null)}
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

export default UserOrder;
