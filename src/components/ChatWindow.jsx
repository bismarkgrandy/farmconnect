import { useState, useEffect, useRef } from "react";
import { useChatStore } from "../store/useChatStore";
import { socketService } from "../lib/socket";
import { Send } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const ChatWindow = ({ chat, currentUser, isSocketConnected }) => {
  const { messages, sendMessage, getMessages } = useChatStore();
  const [newMessage, setNewMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (chat) {
      getMessages(chat._id);
    }
  }, [chat, getMessages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!newMessage.trim() || !chat || !currentUser) return;

    const otherParticipant = chat.participants.find(
      (p) => p._id !== currentUser._id
    );

    if (!otherParticipant) {
      console.error("Could not find other participant");
      return;
    }

    try {
      const messageData = {
        chatId: chat._id,
        senderId: currentUser._id,
        receiverId: otherParticipant._id,
        content: newMessage.trim(),
        messageType: "text",
      };

      await sendMessage(messageData);

      // Also emit via socket for real-time delivery
      if (isSocketConnected) {
        socketService.sendMessage({
          ...messageData,
        });
      }

      setNewMessage("");
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  const getOtherParticipant = () => {
    if (!chat || !currentUser) return null;

    console.log("Chat participants:", chat.participants);
    console.log("Current user ID:", currentUser._id);

    const otherParticipant = chat.participants.find(
      (p) => p._id !== currentUser._id
    );
    console.log("Other participant:", otherParticipant);

    return otherParticipant;
  };

  const formatMessageTime = (timestamp) => {
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch (error) {
      return "";
    }
  };

  const otherParticipant = getOtherParticipant();

  // Early return if required data is not available
  if (!currentUser || !chat) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-2"></div>
          <p className="text-gray-600">Loading chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Chat Header */}
      <div className="p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {/* Avatar */}
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold">
              {otherParticipant?.fullName?.charAt(0).toUpperCase() || "?"}
            </div>

            {/* User Info */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {otherParticipant?.fullName || "Unknown User"}
              </h3>
              <p className="text-sm text-gray-500">
                {isSocketConnected ? "Online" : "Offline"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => {
            const isOwnMessage = message.sender._id === currentUser._id;

            return (
              <div
                key={message._id}
                className={`flex ${
                  isOwnMessage ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    isOwnMessage
                      ? "bg-green-600 text-white"
                      : "bg-white text-gray-900 border border-gray-200"
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                  <p
                    className={`text-xs mt-1 ${
                      isOwnMessage ? "text-green-100" : "text-gray-500"
                    }`}
                  >
                    {formatMessageTime(message.createdAt)}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-gray-200 bg-white">
        <form
          onSubmit={handleSendMessage}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            disabled={!isSocketConnected}
          />
          <button
            type="submit"
            disabled={!newMessage.trim() || !isSocketConnected}
            className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="h-5 w-5" />
          </button>
        </form>

        {!isSocketConnected && (
          <p className="text-xs text-red-500 mt-2">
            Connection lost. Trying to reconnect...
          </p>
        )}
      </div>
    </div>
  );
};

export default ChatWindow;
