import { create } from "zustand";
import { axiosInstance } from "../lib/axios.js";

const useProductStore = create((set, get) => ({
  products: [],
  loading: false,
  error: null,
  currentPage: 1,
  totalPages: 1,

  // Fetch approved products for buyers
  fetchApprovedProducts: async (page = 1, limit = 40) => {
    set({ loading: true, error: null });
    try {
      const response = await axiosInstance.get(
        `products/approved?limit=${limit}&page=${page}`
      );
      // If backend returns { products: [...] }
      const data = response.data.products || response.data;
      set({
        products: data,
        loading: false,
        currentPage: page,
        error: null,
      });
      return data;
    } catch (error) {
      set({
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to fetch products",
        loading: false,
      });
      return [];
    }
  },

  // Delist a product (restore this function)
  delistProduct: async (productId, farmerId) => {
    set({ loading: true, error: null });
    try {
      const response = await axiosInstance.delete(`products/delist`, {
        data: {
          productId: productId,
          farmerId: farmerId,
        },
      });
      // Remove the product from the local state
      const currentProducts = get().products;
      const updatedProducts = currentProducts.filter(
        (product) => product._id !== productId
      );
      set({
        products: updatedProducts,
        loading: false,
        error: null,
      });
      return { success: true, message: "Product delisted successfully" };
    } catch (error) {
      set({
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to delist product",
        loading: false,
      });
      return {
        success: false,
        error: error.response?.data?.message || error.message,
      };
    }
  },
}));

export default useProductStore;
