import { create } from "zustand";
import { axiosInstance } from "../lib/axios.js";

export const useOrderStore = create((set) => ({
  orders: [],
  loading: false,
  fetchOrders: async (authUser_id) => {
    set({ loading: true });
    try {
      // Use URL parameter instead of query parameter
      const res = await axiosInstance.get(`order/my-orders/${authUser_id}`);
      console.log("orders from useOrderStore : ", res.data.orders);
      set({ orders: res.data.orders, loading: false });
    } catch (error) {
      console.log("orders from useOrderStore error : ", error);
      set({ orders: [], loading: false });
    }
  },
}));
