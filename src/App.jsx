import React, { useEffect, Suspense, lazy } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import Loader from "./components/Loader.jsx";
import { useAuthStore } from "./store/useAuthStore.js";

// Lazy load all page components
const LandingPage = lazy(() => import("./pages/LandingPage.jsx"));
const SignupPage = lazy(() => import("./pages/SignupPage.jsx"));
const LoginPage = lazy(() => import("./pages/LoginPage.jsx"));
const HomePage = lazy(() => import("./pages/HomePage.jsx"));
const OtpVerificationPage = lazy(() =>
  import("./pages/OtpVerificationPage.jsx")
);

// Farmer pages
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const ProductsPage = lazy(() => import("./pages/ProductsPage.jsx"));
const OrdersPage = lazy(() => import("./pages/OrdersPage.jsx"));
const BulkOrderPage = lazy(() => import("./pages/BulkOrderPage.jsx"));

// User pages
const UserDashboard = lazy(() => import("./pages/UserDashboard.jsx"));
const UserProducts = lazy(() => import("./pages/UserProducts.jsx"));
const UserCart = lazy(() => import("./pages/UserCart.jsx"));
const UserOrder = lazy(() => import("./pages/UserOrder.jsx"));
const UserBulkOrder = lazy(() => import("./pages/UserBulkOrder.jsx"));

// Shared pages
const ChatPage = lazy(() => import("./pages/ChatPage.jsx"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard.jsx"));
const PaymentCallbackPage = lazy(() =>
  import("./pages/PaymentCallbackPage.jsx")
);

// Protected Route Components
const ProtectedRoute = ({
  children,
  requiredRole,
  redirectTo = "/landing",
}) => {
  const { authUser } = useAuthStore();

  if (!authUser) {
    return <Navigate to={redirectTo} replace />;
  }

  if (
    requiredRole &&
    (!authUser.role || !authUser.role.includes(requiredRole))
  ) {
    return <Navigate to="/landing" replace />;
  }

  return children;
};

const AuthenticatedRoute = ({ children }) => {
  const { authUser } = useAuthStore();

  if (!authUser) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const HomeRedirect = () => {
  const { authUser } = useAuthStore();

  if (!authUser) {
    return <LandingPage />;
  }

  // Check if user has farmer role
  if (authUser.role && authUser.role.includes("farmer")) {
    return <Navigate to="/farmer/dashboard" replace />;
  }

  // Check if user has buyer role
  if (authUser.role && authUser.role.includes("buyer")) {
    return <Navigate to="/user/dashboard" replace />;
  }

  // Default to landing page if no specific role
  return <LandingPage />;
};

const App = () => {
  const { authUser, checkAuth, isCheckingAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  console.log(authUser);

  if (isCheckingAuth && !authUser) return <Loader />;

  return (
    <div>
      <Suspense fallback={<Loader />}>
        <Routes>
          {/* Public routes */}
          <Route path="/landing" element={<LandingPage />} />
          <Route
            path="/signup"
            element={!authUser ? <SignupPage /> : <Navigate to="/" replace />}
          />
          <Route
            path="/login"
            element={!authUser ? <LoginPage /> : <Navigate to="/" replace />}
          />
          <Route path="/otp" element={<OtpVerificationPage />} />

          {/* Home route with role-based redirection */}
          <Route path="/" element={<HomeRedirect />} />

          {/* Farmer protected routes */}
          <Route
            path="/farmer/dashboard"
            element={
              <ProtectedRoute requiredRole="farmer">
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/products"
            element={
              <ProtectedRoute requiredRole="farmer">
                <ProductsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/orders"
            element={
              <ProtectedRoute requiredRole="farmer">
                <OrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/bulk-order"
            element={
              <ProtectedRoute requiredRole="farmer">
                <BulkOrderPage />
              </ProtectedRoute>
            }
          />

          {/* User/Buyer protected routes */}
          <Route
            path="/user/dashboard"
            element={
              <ProtectedRoute requiredRole="buyer">
                <UserDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/products"
            element={
              <ProtectedRoute requiredRole="buyer">
                <UserProducts />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/cart"
            element={
              <ProtectedRoute requiredRole="buyer">
                <UserCart />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/orders"
            element={
              <ProtectedRoute requiredRole="buyer">
                <UserOrder />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/bulk-order"
            element={
              <ProtectedRoute requiredRole="buyer">
                <UserBulkOrder />
              </ProtectedRoute>
            }
          />

          {/* Shared authenticated routes */}
          <Route
            path="/chat"
            element={
              <AuthenticatedRoute>
                <ChatPage />
              </AuthenticatedRoute>
            }
          />

          {/* Admin routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Payment callback */}
          <Route path="/payment/callback" element={<PaymentCallbackPage />} />

          {/* Catch all route - redirect to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default App;
