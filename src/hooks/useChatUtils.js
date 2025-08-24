import { useChatStore } from "../store/useChatStore.js";
import { useAuthStore } from "../store/useAuthStore.js";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export const useChatUtils = () => {
  const { findOrCreateChat } = useChatStore();
  const { authUser } = useAuthStore();
  const navigate = useNavigate();

  const startChatWithUser = async (otherUserId, userName) => {
    try {
      if (!authUser) {
        toast.error("Please log in to start a chat");
        return;
      }

      await findOrCreateChat(authUser._id, otherUserId);
      navigate("/chat");
      toast.success(`Started chat with ${userName}`);
    } catch (error) {
      console.error("Error starting chat:", error);
      toast.error("Failed to start chat");
    }
  };

  return { startChatWithUser };
};
