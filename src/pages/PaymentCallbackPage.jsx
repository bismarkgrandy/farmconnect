import React from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";

export default function PaymentCallbackPage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-green-50 via-white to-green-100 px-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full flex flex-col items-center">
        <h1 className="text-2xl font-bold text-green-900 mb-4">
          Thank you for your payment!
        </h1>
        <p className="text-green-800 mb-6 text-center">
          You will see your payment status in your orders. Click below to return
          to your dashboard.
        </p>
        <button
          className="bg-green-700 hover:bg-green-800 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2"
          onClick={() => navigate("/user/dashboard")}
        >
          <FaArrowLeft /> Return to Dashboard
        </button>
      </div>
    </div>
  );
}
