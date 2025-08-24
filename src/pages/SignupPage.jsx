import { useState, useEffect } from "react";
import { Eye, EyeOff, ArrowLeft, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore.js";

import ghanaRegionsAndDistricts from "../lib/region.js";
const toast = {
  success: (message) => {
    console.log("✅ Success:", message);
    alert("✅ " + message);
  },
  error: (message) => {
    console.log("❌ Error:", message);
    alert("❌ " + message);
  },
};

// Mock Loader component
const Loader = () => (
  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
);

export default function SignupPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Basic info (Step 1)
    fullName: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
    role: "",

    // Buyer info (Step 2 for buyers)
    buyerInfo: {
      region: "",
      district: "",
      businessType: "",
    },

    // Farmer info (Step 2 for farmers)
    farmerInfo: {
      farmName: "",
      paymentDetails: {
        momoNumber: "",
        momoName: "",
      },
      farmRegion: "",
      farmDistrict: "",
      produceTypes: [],
    },
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const { signup } = useAuthStore();

  // Get available districts based on selected region
  const getAvailableDistricts = (region, role) => {
    if (!region) return [];

    const selectedRegion =
      role === "buyer"
        ? formData.buyerInfo.region
        : formData.farmerInfo.farmRegion;
    return ghanaRegionsAndDistricts[selectedRegion] || [];
  };

  // Load saved data from session storage on component mount
  useEffect(() => {
    const savedBasicInfo = sessionStorage.getItem("signupBasicInfo");
    const savedBuyerInfo = sessionStorage.getItem("signupBuyerInfo");
    const savedFarmerInfo = sessionStorage.getItem("signupFarmerInfo");

    if (savedBasicInfo) {
      const parsedBasicData = JSON.parse(savedBasicInfo);
      let updatedFormData = {
        ...formData,
        ...parsedBasicData,
      };

      // Load buyer info if exists
      if (savedBuyerInfo && parsedBasicData.role === "buyer") {
        const parsedBuyerData = JSON.parse(savedBuyerInfo);
        updatedFormData = {
          ...updatedFormData,
          buyerInfo: parsedBuyerData,
        };
      }

      // Load farmer info if exists
      if (savedFarmerInfo && parsedBasicData.role === "farmer") {
        const parsedFarmerData = JSON.parse(savedFarmerInfo);
        updatedFormData = {
          ...updatedFormData,
          farmerInfo: parsedFarmerData,
        };
      }

      setFormData(updatedFormData);

      if (parsedBasicData.role) {
        setCurrentStep(2);
      }
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleBuyerInfoChange = (e) => {
    const { name, value } = e.target;

    // If region changes, reset district
    if (name === "region") {
      setFormData((prev) => ({
        ...prev,
        buyerInfo: {
          ...prev.buyerInfo,
          [name]: value,
          district: "", // Reset district when region changes
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        buyerInfo: {
          ...prev.buyerInfo,
          [name]: value,
        },
      }));
    }

    if (errors[`buyerInfo.${name}`]) {
      setErrors((prev) => ({
        ...prev,
        [`buyerInfo.${name}`]: "",
      }));
    }
  };

  const handleFarmerInfoChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith("payment.")) {
      const paymentField = name.replace("payment.", "");
      setFormData((prev) => ({
        ...prev,
        farmerInfo: {
          ...prev.farmerInfo,
          paymentDetails: {
            ...prev.farmerInfo.paymentDetails,
            [paymentField]: value,
          },
        },
      }));
    } else {
      // If farm region changes, reset farm district
      if (name === "farmRegion") {
        setFormData((prev) => ({
          ...prev,
          farmerInfo: {
            ...prev.farmerInfo,
            [name]: value,
            farmDistrict: "", // Reset district when region changes
          },
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          farmerInfo: {
            ...prev.farmerInfo,
            [name]: value,
          },
        }));
      }
    }

    if (errors[`farmerInfo.${name}`]) {
      setErrors((prev) => ({
        ...prev,
        [`farmerInfo.${name}`]: "",
      }));
    }
  };

  const handleProduceTypesChange = (produceType) => {
    setFormData((prev) => {
      const currentTypes = prev.farmerInfo.produceTypes;
      const updatedTypes = currentTypes.includes(produceType)
        ? currentTypes.filter((type) => type !== produceType)
        : [...currentTypes, produceType];

      return {
        ...prev,
        farmerInfo: {
          ...prev.farmerInfo,
          produceTypes: updatedTypes,
        },
      };
    });

    if (errors["farmerInfo.produceTypes"]) {
      setErrors((prev) => ({
        ...prev,
        "farmerInfo.produceTypes": "",
      }));
    }
  };

  const validateStep1 = () => {
    const newErrors = {};

    // Frontend validation for basic checks only
    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (!formData.role) {
      newErrors.role = "Please select a role";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};

    // Basic frontend validation - backend will handle detailed validation
    if (formData.role === "buyer") {
      if (!formData.buyerInfo.region.trim()) {
        newErrors["buyerInfo.region"] = "Region is required";
      }
      if (!formData.buyerInfo.district.trim()) {
        newErrors["buyerInfo.district"] = "District is required";
      }
      if (!formData.buyerInfo.businessType.trim()) {
        newErrors["buyerInfo.businessType"] = "Business type is required";
      }
    }

    if (formData.role === "farmer") {
      if (!formData.farmerInfo.farmName.trim()) {
        newErrors["farmerInfo.farmName"] = "Farm name is required";
      }
      if (!formData.farmerInfo.paymentDetails.momoNumber.trim()) {
        newErrors["farmerInfo.momoNumber"] = "Mobile money number is required";
      }
      if (!formData.farmerInfo.paymentDetails.momoName.trim()) {
        newErrors["farmerInfo.momoName"] = "Mobile money name is required";
      }
      if (!formData.farmerInfo.farmRegion.trim()) {
        newErrors["farmerInfo.farmRegion"] = "Farm region is required";
      }
      if (!formData.farmerInfo.farmDistrict.trim()) {
        newErrors["farmerInfo.farmDistrict"] = "Farm district is required";
      }
      if (formData.farmerInfo.produceTypes.length === 0) {
        newErrors["farmerInfo.produceTypes"] =
          "Please select at least one produce type";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (currentStep === 1) {
      if (validateStep1()) {
        // Save basic info to session storage
        const basicInfo = {
          fullName: formData.fullName,
          email: formData.email,
          phoneNumber: formData.phoneNumber,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
          role: formData.role,
        };
        sessionStorage.setItem("signupBasicInfo", JSON.stringify(basicInfo));
        setCurrentStep(2);
      }
    }
  };

  const handleBack = () => {
    if (currentStep === 2) {
      setCurrentStep(1);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep2()) {
      return;
    }

    setIsLoading(true);
    setErrors({}); // Clear any existing errors

    try {
      // Save role-specific info to sessionStorage before calling signup
      if (formData.role === "buyer") {
        sessionStorage.setItem(
          "signupBuyerInfo",
          JSON.stringify(formData.buyerInfo)
        );
      } else if (formData.role === "farmer") {
        sessionStorage.setItem(
          "signupFarmerInfo",
          JSON.stringify(formData.farmerInfo)
        );
      }

      // Prepare the complete form data for the signup call
      const completeFormData = {
        fullName: formData.fullName,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        role: formData.role,
        ...(formData.role === "buyer" && { buyerInfo: formData.buyerInfo }),
        ...(formData.role === "farmer" && { farmerInfo: formData.farmerInfo }),
      };

      console.log("Sending form data:", completeFormData); // Debug log

      const result = await signup(completeFormData);
      console.log("result:", result);

      if (result.success && result.otpSent) {
        navigate("/otp");
      }
    } catch (error) {
      console.error("Signup error:", error);

      // Handle backend validation errors
      if (error.validationErrors) {
        setErrors(error.validationErrors);
      } else {
        toast.error(error.message || "Signup failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const produceTypes = [
    "Vegetables",
    "Fruits",
    "Grains",
    "Legumes",
    "Tubers",
    "Spices",
    "Herbs",
    "Livestock",
  ];

  const businessTypes = [
    "Restaurant",
    "Retailer",
    "Wholesaler",
    "Food Processor",
    "Export/Import",
    "Other",
  ];

  const ghanaRegions = Object.keys(ghanaRegionsAndDistricts);

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
      }}
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden"
        style={{ backgroundColor: "#fefefe" }}
      >
        {/* Header */}
        <div className="px-6 pt-8 pb-6 text-center">
          <h1 className="text-3xl font-bold mb-4" style={{ color: "#2d5016" }}>
            Sign Up
          </h1>
          <div className="flex items-center justify-center gap-2 mb-2">
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "#4a7c59" }}
            >
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
            <span className="text-xl font-bold" style={{ color: "#2d5016" }}>
              FarmConnect
            </span>
          </div>
          <p className="text-sm" style={{ color: "#666" }}>
            Connect farmers and buyers
          </p>

          {/* Step Indicator */}
          <div className="flex items-center justify-center mt-4 space-x-2">
            <div
              className={`w-3 h-3 rounded-full ${
                currentStep >= 1 ? "bg-green-600" : "bg-gray-300"
              }`}
            ></div>
            <div
              className={`w-8 h-1 ${
                currentStep >= 2 ? "bg-green-600" : "bg-gray-300"
              }`}
            ></div>
            <div
              className={`w-3 h-3 rounded-full ${
                currentStep >= 2 ? "bg-green-600" : "bg-gray-300"
              }`}
            ></div>
          </div>
          <p className="text-xs mt-2 text-gray-500">
            Step {currentStep} of 2:{" "}
            {currentStep === 1
              ? "Basic Information"
              : `${formData.role} Information`}
          </p>
        </div>

        {/* Form */}
        <div className="px-6 pb-8 space-y-4">
          {currentStep === 1 && (
            <>
              {/* Full Name Field */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "#2d5016" }}
                >
                  Full Name
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="Full Name"
                  className="w-full px-4 py-4 rounded-xl border focus:outline-none focus:ring-2 text-gray-700"
                  style={{
                    backgroundColor: "#f8f9fa",
                    borderColor: errors.fullName ? "#dc3545" : "#e9ecef",
                  }}
                />
                {errors.fullName && (
                  <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>
                )}
              </div>

              {/* Email Field */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "#2d5016" }}
                >
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Email"
                  className="w-full px-4 py-4 rounded-xl border focus:outline-none focus:ring-2 text-gray-700"
                  style={{
                    backgroundColor: "#f8f9fa",
                    borderColor: errors.email ? "#dc3545" : "#e9ecef",
                  }}
                />
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                )}
              </div>

              {/* Phone Number Field */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "#2d5016" }}
                >
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleInputChange}
                  placeholder="Phone Number"
                  className="w-full px-4 py-4 rounded-xl border focus:outline-none focus:ring-2 text-gray-700"
                  style={{
                    backgroundColor: "#f8f9fa",
                    borderColor: errors.phoneNumber ? "#dc3545" : "#e9ecef",
                  }}
                />
                {errors.phoneNumber && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.phoneNumber}
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "#2d5016" }}
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Password (min. 6 characters)"
                    className="w-full px-4 py-4 pr-12 rounded-xl border focus:outline-none focus:ring-2 text-gray-700"
                    style={{
                      backgroundColor: "#f8f9fa",
                      borderColor: errors.password ? "#dc3545" : "#e9ecef",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 text-xs mt-1">{errors.password}</p>
                )}
              </div>

              {/* Confirm Password Field */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "#2d5016" }}
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="Confirm Password"
                    className="w-full px-4 py-4 pr-12 rounded-xl border focus:outline-none focus:ring-2 text-gray-700"
                    style={{
                      backgroundColor: "#f8f9fa",
                      borderColor: errors.confirmPassword
                        ? "#dc3545"
                        : "#e9ecef",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              {/* Role Selection */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "#2d5016" }}
                >
                  Role
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      handleInputChange({
                        target: { name: "role", value: "farmer" },
                      })
                    }
                    className={`px-4 py-4 rounded-xl border-2 transition-all duration-200 font-medium ${
                      formData.role === "farmer"
                        ? "text-white"
                        : "text-gray-600 hover:border-opacity-60"
                    }`}
                    style={{
                      backgroundColor:
                        formData.role === "farmer" ? "#4a7c59" : "#f8f9fa",
                      borderColor:
                        formData.role === "farmer"
                          ? "#4a7c59"
                          : errors.role
                          ? "#dc3545"
                          : "#e9ecef",
                    }}
                  >
                    Farmer
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleInputChange({
                        target: { name: "role", value: "buyer" },
                      })
                    }
                    className={`px-4 py-4 rounded-xl border-2 transition-all duration-200 font-medium ${
                      formData.role === "buyer"
                        ? "text-white"
                        : "text-gray-600 hover:border-opacity-60"
                    }`}
                    style={{
                      backgroundColor:
                        formData.role === "buyer" ? "#4a7c59" : "#f8f9fa",
                      borderColor:
                        formData.role === "buyer"
                          ? "#4a7c59"
                          : errors.role
                          ? "#dc3545"
                          : "#e9ecef",
                    }}
                  >
                    Buyer
                  </button>
                </div>
                {errors.role && (
                  <p className="text-red-500 text-xs mt-1">{errors.role}</p>
                )}
              </div>

              {/* Next Button */}
              <button
                type="button"
                onClick={handleNext}
                className="w-full text-white font-bold py-4 px-4 rounded-xl transition-all duration-200 mt-6 hover:opacity-90 flex items-center justify-center"
                style={{ backgroundColor: "#2d5016" }}
              >
                Next <ArrowRight size={20} className="ml-2" />
              </button>
            </>
          )}

          {currentStep === 2 && formData.role === "buyer" && (
            <>
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex items-center text-gray-600 hover:text-gray-800"
                >
                  <ArrowLeft size={20} className="mr-1" /> Back
                </button>
                <h3
                  className="text-lg font-semibold"
                  style={{ color: "#2d5016" }}
                >
                  Buyer Information
                </h3>
              </div>

              {/* Region */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "#2d5016" }}
                >
                  Region
                </label>
                <select
                  name="region"
                  value={formData.buyerInfo.region}
                  onChange={handleBuyerInfoChange}
                  className="w-full px-4 py-4 rounded-xl border focus:outline-none focus:ring-2 text-gray-700"
                  style={{
                    backgroundColor: "#f8f9fa",
                    borderColor: errors["buyerInfo.region"]
                      ? "#dc3545"
                      : "#e9ecef",
                  }}
                >
                  <option value="">Select Region</option>
                  {ghanaRegions.map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
                {errors["buyerInfo.region"] && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors["buyerInfo.region"]}
                  </p>
                )}
              </div>

              {/* District */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "#2d5016" }}
                >
                  District
                </label>
                <select
                  name="district"
                  value={formData.buyerInfo.district}
                  onChange={handleBuyerInfoChange}
                  disabled={!formData.buyerInfo.region}
                  className="w-full px-4 py-4 rounded-xl border focus:outline-none focus:ring-2 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: "#f8f9fa",
                    borderColor: errors["buyerInfo.district"]
                      ? "#dc3545"
                      : "#e9ecef",
                  }}
                >
                  <option value="">
                    {formData.buyerInfo.region
                      ? "Select District"
                      : "Select Region First"}
                  </option>
                  {getAvailableDistricts(
                    formData.buyerInfo.region,
                    "buyer"
                  ).map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
                {errors["buyerInfo.district"] && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors["buyerInfo.district"]}
                  </p>
                )}
              </div>

              {/* Business Type */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "#2d5016" }}
                >
                  Business Type
                </label>
                <select
                  name="businessType"
                  value={formData.buyerInfo.businessType}
                  onChange={handleBuyerInfoChange}
                  className="w-full px-4 py-4 rounded-xl border focus:outline-none focus:ring-2 text-gray-700"
                  style={{
                    backgroundColor: "#f8f9fa",
                    borderColor: errors["buyerInfo.businessType"]
                      ? "#dc3545"
                      : "#e9ecef",
                  }}
                >
                  <option value="">Select Business Type</option>
                  {businessTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                {errors["buyerInfo.businessType"] && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors["buyerInfo.businessType"]}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isLoading}
                className="w-full text-white font-bold py-4 px-4 rounded-xl transition-all duration-200 mt-6 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                style={{ backgroundColor: "#2d5016" }}
              >
                {isLoading ? (
                  <>
                    <Loader />
                    <span className="ml-2">Creating Account...</span>
                  </>
                ) : (
                  "Create Account"
                )}
              </button>
            </>
          )}

          {currentStep === 2 && formData.role === "farmer" && (
            <>
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex items-center text-gray-600 hover:text-gray-800"
                >
                  <ArrowLeft size={20} className="mr-1" /> Back
                </button>
                <h3
                  className="text-lg font-semibold"
                  style={{ color: "#2d5016" }}
                >
                  Farmer Information
                </h3>
              </div>

              {/* Farm Name */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "#2d5016" }}
                >
                  Farm Name
                </label>
                <input
                  type="text"
                  name="farmName"
                  value={formData.farmerInfo.farmName}
                  onChange={handleFarmerInfoChange}
                  placeholder="Farm Name"
                  className="w-full px-4 py-4 rounded-xl border focus:outline-none focus:ring-2 text-gray-700"
                  style={{
                    backgroundColor: "#f8f9fa",
                    borderColor: errors["farmerInfo.farmName"]
                      ? "#dc3545"
                      : "#e9ecef",
                  }}
                />
                {errors["farmerInfo.farmName"] && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors["farmerInfo.farmName"]}
                  </p>
                )}
              </div>

              {/* Mobile Money Details */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "#2d5016" }}
                >
                  Mobile Money Number
                </label>
                <input
                  type="tel"
                  name="payment.momoNumber"
                  value={formData.farmerInfo.paymentDetails.momoNumber}
                  onChange={handleFarmerInfoChange}
                  placeholder="Mobile Money Number"
                  className="w-full px-4 py-4 rounded-xl border focus:outline-none focus:ring-2 text-gray-700"
                  style={{
                    backgroundColor: "#f8f9fa",
                    borderColor: errors["farmerInfo.momoNumber"]
                      ? "#dc3545"
                      : "#e9ecef",
                  }}
                />
                {errors["farmerInfo.momoNumber"] && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors["farmerInfo.momoNumber"]}
                  </p>
                )}
              </div>

              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "#2d5016" }}
                >
                  Mobile Money Name
                </label>
                <input
                  type="text"
                  name="payment.momoName"
                  value={formData.farmerInfo.paymentDetails.momoName}
                  onChange={handleFarmerInfoChange}
                  placeholder="Name on Mobile Money Account"
                  className="w-full px-4 py-4 rounded-xl border focus:outline-none focus:ring-2 text-gray-700"
                  style={{
                    backgroundColor: "#f8f9fa",
                    borderColor: errors["farmerInfo.momoName"]
                      ? "#dc3545"
                      : "#e9ecef",
                  }}
                />
                {errors["farmerInfo.momoName"] && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors["farmerInfo.momoName"]}
                  </p>
                )}
              </div>

              {/* Farm Region */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "#2d5016" }}
                >
                  Farm Region
                </label>
                <select
                  name="farmRegion"
                  value={formData.farmerInfo.farmRegion}
                  onChange={handleFarmerInfoChange}
                  className="w-full px-4 py-4 rounded-xl border focus:outline-none focus:ring-2 text-gray-700"
                  style={{
                    backgroundColor: "#f8f9fa",
                    borderColor: errors["farmerInfo.farmRegion"]
                      ? "#dc3545"
                      : "#e9ecef",
                  }}
                >
                  <option value="">Select Farm Region</option>
                  {ghanaRegions.map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
                {errors["farmerInfo.farmRegion"] && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors["farmerInfo.farmRegion"]}
                  </p>
                )}
              </div>

              {/* Farm District */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "#2d5016" }}
                >
                  Farm District
                </label>
                <select
                  name="farmDistrict"
                  value={formData.farmerInfo.farmDistrict}
                  onChange={handleFarmerInfoChange}
                  disabled={!formData.farmerInfo.farmRegion}
                  className="w-full px-4 py-4 rounded-xl border focus:outline-none focus:ring-2 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: "#f8f9fa",
                    borderColor: errors["farmerInfo.farmDistrict"]
                      ? "#dc3545"
                      : "#e9ecef",
                  }}
                >
                  <option value="">
                    {formData.farmerInfo.farmRegion
                      ? "Select Farm District"
                      : "Select Region First"}
                  </option>
                  {getAvailableDistricts(
                    formData.farmerInfo.farmRegion,
                    "farmer"
                  ).map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
                {errors["farmerInfo.farmDistrict"] && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors["farmerInfo.farmDistrict"]}
                  </p>
                )}
              </div>

              {/* Produce Types */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "#2d5016" }}
                >
                  Produce Types
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {produceTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => handleProduceTypesChange(type)}
                      className={`px-3 py-2 rounded-lg border-2 transition-all duration-200 text-sm font-medium ${
                        formData.farmerInfo.produceTypes.includes(type)
                          ? "text-white"
                          : "text-gray-600 hover:border-opacity-60"
                      }`}
                      style={{
                        backgroundColor:
                          formData.farmerInfo.produceTypes.includes(type)
                            ? "#4a7c59"
                            : "#f8f9fa",
                        borderColor: formData.farmerInfo.produceTypes.includes(
                          type
                        )
                          ? "#4a7c59"
                          : "#e9ecef",
                      }}
                    >
                      {type}
                    </button>
                  ))}
                </div>
                {errors["farmerInfo.produceTypes"] && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors["farmerInfo.produceTypes"]}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isLoading}
                className="w-full text-white font-bold py-4 px-4 rounded-xl transition-all duration-200 mt-6 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                style={{ backgroundColor: "#2d5016" }}
              >
                {isLoading ? (
                  <>
                    <Loader />
                    <span className="ml-2">Creating Account...</span>
                  </>
                ) : (
                  "Create Account"
                )}
              </button>
            </>
          )}

          {/* Already have account link */}
          <div className="text-center mt-6">
            <p className="text-sm text-gray-600">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-medium hover:underline"
                style={{ color: "#4a7c59" }}
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
