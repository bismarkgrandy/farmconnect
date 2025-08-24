import { useState, useEffect, useRef } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore.js";

const Loader = () => (
  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
);

export default function OtpVerificationPage() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const inputRefs = useRef([]);
  const navigate = useNavigate();

  // Get store methods
  const { verifyOtp, resendOtp } = useAuthStore();

  useEffect(() => {
    inputRefs.current = inputRefs.current.slice(0, 6);
  }, []);

  useEffect(() => {
    // Check if signup data exists
    const savedBasicInfo = sessionStorage.getItem("signupBasicInfo");
    if (savedBasicInfo) {
      const basicInfo = JSON.parse(savedBasicInfo);
      setUserEmail(basicInfo.email);
    } else {
      toast.error("No signup data found. Please start again.");
      navigate("/signup");
      return;
    }

    // Start countdown timer
    const countdown = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          clearInterval(countdown);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdown);
  }, [navigate]);

  const handleInputChange = (index, value) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6);
    const newOtp = pastedData
      .split("")
      .concat(Array(6 - pastedData.length).fill(""));
    setOtp(newOtp.slice(0, 6));
    const nextIndex = Math.min(pastedData.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  const handleVerifyOtp = async () => {
    const enteredOtp = otp.join("");

    if (enteredOtp.length !== 6) {
      toast.error("Please enter all 6 digits of the OTP");
      return;
    }

    setIsLoading(true);

    try {
      const result = await verifyOtp(enteredOtp);

      if (result.success) {
        // Clear OTP inputs
        setOtp(["", "", "", "", "", ""]);

        // Navigate to home after successful verification
        setTimeout(() => {
          navigate("/");
        }, 2000);
      }
    } catch (error) {
      console.error("OTP verification error:", error);
      // Error handling is already done in the store (toast messages)
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!canResend || !userEmail) return;

    setIsResending(true);

    try {
      const result = await resendOtp();

      if (result.success) {
        // Reset timer and form state
        setTimer(60);
        setCanResend(false);
        setOtp(["", "", "", "", "", ""]);
        inputRefs.current[0]?.focus();

        // Start new countdown
        const countdown = setInterval(() => {
          setTimer((prev) => {
            if (prev <= 1) {
              setCanResend(true);
              clearInterval(countdown);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    } catch (error) {
      console.error("Resend OTP error:", error);
      // Error handling is already done in the store (toast messages)
    } finally {
      setIsResending(false);
    }
  };

  const handleGoBack = () => {
    navigate("/signup");
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
      }}
    >
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-8 pb-6 text-center">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={handleGoBack}
              className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowLeft size={20} className="mr-1" />
            </button>
            <h1 className="text-3xl font-bold text-green-900">Verify OTP</h1>
            <div className="w-6"></div>
          </div>

          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-full flex items-center justify-center bg-green-700">
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
            <span className="text-xl font-bold text-green-900">
              FarmConnect
            </span>
          </div>

          <p className="text-sm mb-4 text-gray-600">
            We've sent a 6-digit verification code to
          </p>
          <p className="text-sm font-semibold mb-6 text-green-900">
            {userEmail}
          </p>
        </div>

        {/* OTP Input Section */}
        <div className="px-6 pb-8">
          <div className="mb-6">
            <label className="block text-sm font-medium mb-4 text-center text-green-900">
              Enter Verification Code
            </label>

            <div className="flex justify-center gap-3 mb-6">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength="1"
                  value={digit}
                  onChange={(e) =>
                    handleInputChange(index, e.target.value.replace(/\D/g, ""))
                  }
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={index === 0 ? handlePaste : undefined}
                  className={`w-12 h-14 text-center text-xl font-bold rounded-xl border-2 focus:outline-none focus:ring-2 transition-all duration-200 ${
                    digit ? "border-green-700" : "border-gray-300"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="text-center mb-6">
            {!canResend ? (
              <p className="text-sm text-gray-600">
                Resend code in{" "}
                <span className="font-semibold text-green-700">
                  {formatTime(timer)}
                </span>
              </p>
            ) : (
              <button
                onClick={handleResendOtp}
                disabled={isResending}
                className="flex items-center justify-center mx-auto text-sm font-medium hover:underline transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-green-700"
              >
                {isResending ? (
                  <>
                    <Loader />
                    <span className="ml-2">Resending...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw size={16} className="mr-1" />
                    Resend OTP
                  </>
                )}
              </button>
            )}
          </div>

          <button
            onClick={handleVerifyOtp}
            disabled={isLoading || otp.join("").length !== 6}
            className="w-full text-white font-bold py-4 px-4 rounded-xl transition-all duration-200 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center bg-green-900"
          >
            {isLoading ? (
              <>
                <Loader />
                <span className="ml-2">Verifying...</span>
              </>
            ) : (
              "Verify & Create Account"
            )}
          </button>

          <div className="text-center mt-6">
            <p className="text-xs text-gray-500">
              Didn't receive the code? Check your spam folder or{" "}
              <button
                onClick={canResend ? handleResendOtp : undefined}
                className={`font-medium ${
                  canResend
                    ? "hover:underline"
                    : "cursor-not-allowed opacity-50"
                } text-green-700`}
              >
                resend it
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
