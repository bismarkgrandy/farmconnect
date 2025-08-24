import { create } from "zustand";
import { axiosInstance } from "../lib/axios.js";
import { socketService } from "../lib/socket.js";
import toast from "react-hot-toast";

export const useChatStore = create((set, get) => ({
  // State
  chats: [],
  messages: [],
  selectedChat: null,
  isLoading: false,
  error: null,

  // Actions
  setSelectedChat: (chat) => set({ selectedChat: chat }),

  // Get all chats for the current user
  getChats: async (userId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.get(`/chats/${userId}`);
      set({ chats: response.data, isLoading: false });
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to fetch chats",
        isLoading: false,
      });
      toast.error("Failed to load chats");
    }
  },

  // Find or create a chat between two users
  findOrCreateChat: async (user1Id, user2Id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.post("/chats/find-chat", {
        user1: user1Id,
        user2: user2Id,
      });
      const chat = response.data;

      // Add to chats if not already exists
      const { chats } = get();
      const existingChat = chats.find((c) => c._id === chat._id);
      if (!existingChat) {
        set({ chats: [chat, ...chats] });
      }

      set({ selectedChat: chat, isLoading: false });
      return chat;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to create chat",
        isLoading: false,
      });
      toast.error("Failed to start chat");
      throw error;
    }
  },

  // Get messages for a specific chat
  getMessages: async (chatId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.get(`/messages/${chatId}`);
      set({ messages: response.data, isLoading: false });
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to fetch messages",
        isLoading: false,
      });
      toast.error("Failed to load messages");
    }
  },

  // Send a message
  sendMessage: async (messageData) => {
    try {
      const response = await axiosInstance.post("/messages/send", messageData);
      const newMessage = response.data;

      // Add message to current messages
      const { messages } = get();
      set({ messages: [...messages, newMessage] });

      // Update the last message in chats
      const { chats, selectedChat } = get();
      const updatedChats = chats.map((chat) =>
        chat._id === selectedChat?._id
          ? { ...chat, lastMessage: newMessage }
          : chat
      );
      set({ chats: updatedChats });

      return newMessage;
    } catch (error) {
      toast.error("Failed to send message");
      throw error;
    }
  },

  // Add received message to the store
  addReceivedMessage: (message) => {
    const { messages, selectedChat, chats } = get();

    // If the message is for the currently selected chat, add it to messages
    if (selectedChat && message.chat === selectedChat._id) {
      set({ messages: [...messages, message] });
    }

    // Update the last message in chats
    const updatedChats = chats.map((chat) =>
      chat._id === message.chat ? { ...chat, lastMessage: message } : chat
    );
    set({ chats: updatedChats });
  },

  // Mark message as read
  markAsRead: async (messageId) => {
    try {
      await axiosInstance.patch(`/messages/${messageId}`);

      // Update message in store
      const { messages } = get();
      const updatedMessages = messages.map((msg) =>
        msg._id === messageId ? { ...msg, read: true } : msg
      );
      set({ messages: updatedMessages });
    } catch (error) {
      console.error("Failed to mark message as read:", error);
    }
  },

  // Edit message
  editMessage: async (messageId, newContent) => {
    try {
      const response = await axiosInstance.put(`/messages/${messageId}`, {
        content: newContent,
      });

      // Update message in store
      const { messages } = get();
      const updatedMessages = messages.map((msg) =>
        msg._id === messageId ? { ...msg, content: newContent } : msg
      );
      set({ messages: updatedMessages });

      toast.success("Message updated");
      return response.data;
    } catch (error) {
      toast.error("Failed to update message");
      throw error;
    }
  },

  // Delete message
  deleteMessage: async (messageId) => {
    try {
      await axiosInstance.delete(`/messages/${messageId}`);

      // Remove message from store
      const { messages } = get();
      const updatedMessages = messages.filter((msg) => msg._id !== messageId);
      set({ messages: updatedMessages });

      toast.success("Message deleted");
    } catch (error) {
      toast.error("Failed to delete message");
      throw error;
    }
  },

  // Clear all chat data (for logout)
  clearChatData: () =>
    set({
      chats: [],
      messages: [],
      selectedChat: null,
      isLoading: false,
      error: null,
    }),
}));
