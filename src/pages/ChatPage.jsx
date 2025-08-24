import { useState, useEffect } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { socketService } from "../lib/socket";
import ChatSidebar from "../components/ChatSidebar";
import ChatWindow from "../components/ChatWindow";
import { MessageSquare } from "lucide-react";

const ChatPage = () => {
  const { authUser } = useAuthStore();
  const { chats, selectedChat, getChats, addReceivedMessage, clearChatData } =
    useChatStore();

  const [isSocketConnected, setIsSocketConnected] = useState(false);

  useEffect(() => {
    console.log("ChatPage authUser:", authUser);

    if (authUser) {
      // Connect to socket and join room
      socketService.connect(authUser._id);
      setIsSocketConnected(true);

      // Get user's chats
      getChats(authUser._id);

      // Listen for incoming messages
      socketService.onReceiveMessage((message) => {
        addReceivedMessage(message);
      });
    }

    return () => {
      socketService.offReceiveMessage();
    };
  }, [authUser, getChats, addReceivedMessage]);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      clearChatData();
      socketService.disconnect();
    };
  }, [clearChatData]);

  if (!authUser) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <MessageSquare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Please log in to access chat</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Chat Sidebar */}
      <div className="w-1/3 bg-white border-r border-gray-300">
        <ChatSidebar
          chats={chats}
          selectedChat={selectedChat}
          currentUser={authUser}
        />
      </div>

      {/* Chat Window */}
      <div className="w-2/3">
        {selectedChat ? (
          <ChatWindow
            chat={selectedChat}
            currentUser={authUser}
            isSocketConnected={isSocketConnected}
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <MessageSquare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Select a chat to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
