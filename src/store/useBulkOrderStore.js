import { create } from "zustand";
import { axiosInstance } from "../lib/axios.js";

export const useBulkOrderStore = create((set) => ({
  bulkOrders: [],
  loading: false,
  fetchFarmerBulkOrders: async (farmerId) => {
    set({ loading: true });
    try {
      const res = await axiosInstance.get(
        `bulk-order/my-bulk-orders/${farmerId}`
      );
      set({ bulkOrders: res.data, loading: false });
    } catch (error) {
      set({ bulkOrders: [], loading: false });
    }
  },
  createBulkOrder: async (data) => {
    try {
      const res = await axiosInstance.post("bulk-order/create", data);
      return res.data;
    } catch (error) {
      throw error;
    }
  },
}));
