import { create } from "zustand";
import { axiosInstance } from "../lib/axios.js";
import { toast } from "react-toastify";
import axios from "axios";

export const useAuthStore = create((set, get) => ({
  authUser: null,
  isCheckingAuth: true,

  checkAuth: () => {
    try {
      const savedUser = localStorage.getItem("authUser");
      if (savedUser) {
        set({ authUser: JSON.parse(savedUser) });
        toast.success("Welcome back!");
      } else {
        set({ authUser: null });
      }
    } catch (err) {
      console.error("checkAuth error:", err);
      set({ authUser: null });
    } finally {
      set({ isCheckingAuth: false });
    }
  },

  signup: async (formData) => {
    try {
      const response = await axiosInstance.post("auth/signup", formData);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Signup failed";
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  },

  // verifyOtp: async (enteredOtp) => {
  //   try {
  //     // Get signup data from sessionStorage (matching your OTP page)
  //     const savedBasicInfo = sessionStorage.getItem("signupBasicInfo");
  //     const savedBuyerInfo = sessionStorage.getItem("signupBuyerInfo");
  //     const savedFarmerInfo = sessionStorage.getItem("signupFarmerInfo");

  //     if (!savedBasicInfo) {
  //       const error = new Error("Signup data not found. Please start again.");
  //       toast.error(error.message);
  //       throw error;
  //     }

  //     const basicInfo = JSON.parse(savedBasicInfo);
  //     const buyerInfo = savedBuyerInfo ? JSON.parse(savedBuyerInfo) : null;
  //     const farmerInfo = savedFarmerInfo ? JSON.parse(savedFarmerInfo) : null;

  //     const requestBody = {
  //       fullName: basicInfo.fullName,
  //       email: basicInfo.email,
  //       phoneNumber: basicInfo.phoneNumber,
  //       password: basicInfo.password,
  //       role: basicInfo.role,
  //       profilePicture: basicInfo.profilePicture || "",
  //       buyerInfo: buyerInfo || { region: "", district: "", businessType: "" },
  //       farmerInfo: farmerInfo || {
  //         farmName: "",
  //         paymentDetails: { momoNumber: "", momoName: "" },
  //         farmRegion: "",
  //         farmDistrict: "",
  //         produceTypes: [],
  //       },
  //       enteredOtp,
  //     };

  //     const response = await axiosInstance.post("auth/verify-otp", requestBody);

  //     const data = response.data;

  //     if (data.ok) {
  //       set({ authUser: data.userToReturn || data });
  //       console.log("authUser :", data.userToReturn);
  //       toast.success(data.message || "Account created successfully!");

  //       // Clear signup data after successful verification
  //       sessionStorage.removeItem("signupBasicInfo");
  //       sessionStorage.removeItem("signupBuyerInfo");
  //       sessionStorage.removeItem("signupFarmerInfo");

  //       return { success: true, ...data };
  //     } else {
  //       const errorMessage = data.message || "OTP verification failed";
  //       toast.error(errorMessage);
  //       throw new Error(errorMessage);
  //     }
  //   } catch (error) {
  //     const errorMessage =
  //       error.response?.data?.message ||
  //       error.message ||
  //       "OTP verification failed";
  //     if (!error.response) {
  //       // Only show toast if it wasn't already shown above
  //       toast.error(errorMessage);
  //     }
  //     throw new Error(errorMessage);
  //   }
  // },

  verifyOtp: async (enteredOtp) => {
    try {
      const savedBasicInfo = sessionStorage.getItem("signupBasicInfo");
      const savedBuyerInfo = sessionStorage.getItem("signupBuyerInfo");
      const savedFarmerInfo = sessionStorage.getItem("signupFarmerInfo");

      if (!savedBasicInfo) {
        throw new Error("Signup data not found. Please start again.");
      }

      const basicInfo = JSON.parse(savedBasicInfo);
      const buyerInfo = savedBuyerInfo ? JSON.parse(savedBuyerInfo) : null;
      const farmerInfo = savedFarmerInfo ? JSON.parse(savedFarmerInfo) : null;

      const requestBody = {
        fullName: basicInfo.fullName,
        email: basicInfo.email,
        phoneNumber: basicInfo.phoneNumber,
        password: basicInfo.password,
        role: basicInfo.role,
        profilePicture: basicInfo.profilePicture || "",
        buyerInfo: buyerInfo || { region: "", district: "", businessType: "" },
        farmerInfo: farmerInfo || {
          farmName: "",
          paymentDetails: { momoNumber: "", momoName: "" },
          farmRegion: "",
          farmDistrict: "",
          produceTypes: [],
        },
        enteredOtp,
      };

      const response = await axiosInstance.post("auth/verify-otp", requestBody);
      const data = response.data;

      if (data.ok) {
        const user = data.userToReturn || data;
        localStorage.setItem("authUser", JSON.stringify(user)); // save to localStorage
        set({ authUser: user });
        toast.success(data.message || "Account created successfully!");

        // clear temporary signup data
        sessionStorage.removeItem("signupBasicInfo");
        sessionStorage.removeItem("signupBuyerInfo");
        sessionStorage.removeItem("signupFarmerInfo");

        return { success: true, ...data };
      } else {
        throw new Error(data.message || "OTP verification failed");
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      toast.error(errorMessage);
      throw new Error(errorMessage);
    }
  },

  resendOtp: async () => {
    try {
      // Get email from sessionStorage (matching your OTP page)
      const savedBasicInfo = sessionStorage.getItem("signupBasicInfo");

      if (!savedBasicInfo) {
        const error = new Error("No signup data found. Please start again.");
        toast.error(error.message);
        throw error;
      }

      const basicInfo = JSON.parse(savedBasicInfo);

      const response = await axiosInstance.post("auth/resend-otp", {
        email: basicInfo.email,
      });

      const data = response.data;

      if (data.ok) {
        toast.success(data.message || "OTP resent successfully!");
        return { success: true, ...data };
      } else {
        const errorMessage = data.message || "Failed to resend OTP";
        toast.error(errorMessage);
        throw new Error(errorMessage);
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to resend OTP";
      if (!error.response) {
        // Only show toast if it wasn't already shown above
        toast.error(errorMessage);
      }
      throw new Error(errorMessage);
    }
  },

  login: async (credentials) => {
    try {
      const response = await axiosInstance.post("auth/login", credentials);
      const user = response.data.user;
      localStorage.setItem("authUser", JSON.stringify(user));
      set({ authUser: user });
      console.log(response.data);
      toast.success(response.data.message);
    } catch (error) {
      const errorMessage = error.response?.data?.message;
      set({ authUser: null });
      console.log(errorMessage);
      throw new Error(errorMessage || "Login failed");
    }
  },

  logout: () => {
    localStorage.removeItem("authUser");
    set({ authUser: null });
    toast.success("Logged out successfully");
  },

  // logout: async () => {
  //   try {
  //     await axiosInstance.post("auth/logout");
  //     set({ authUser: null });
  //     toast.success("Logged out successfully");
  //   } catch (error) {
  //     toast.error(error.response.data.message);
  //   }
  // },
}));
