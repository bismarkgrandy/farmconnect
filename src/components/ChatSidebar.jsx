import { useState, useEffect } from "react";
import { useChatStore } from "../store/useChatStore";
import { Search, MessageSquare } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const ChatSidebar = ({ chats, selectedChat, currentUser }) => {
  const { setSelectedChat, getMessages } = useChatStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredChats, setFilteredChats] = useState(chats);

  useEffect(() => {
    if (searchTerm) {
      const filtered = chats.filter((chat) => {
        const otherParticipant = chat.participants.find(
          (p) => p._id !== currentUser._id
        );
        return otherParticipant?.fullName
          .toLowerCase()
          .includes(searchTerm.toLowerCase());
      });
      setFilteredChats(filtered);
    } else {
      setFilteredChats(chats);
    }
  }, [searchTerm, chats, currentUser._id]);

  const handleChatSelect = async (chat) => {
    setSelectedChat(chat);
    await getMessages(chat._id);
  };

  const getOtherParticipant = (chat) => {
    return chat.participants.find((p) => p._id !== currentUser._id);
  };

  const formatLastMessageTime = (timestamp) => {
    if (!timestamp) return "";
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch (error) {
      return "";
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 bg-green-600 text-white">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Chats</h2>
        </div>
      </div>

      {/* Search */}
      <div className="p-4 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search chats..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {filteredChats.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <MessageSquare className="h-12 w-12 mb-2" />
            <p>No chats yet</p>
          </div>
        ) : (
          filteredChats.map((chat) => {
            const otherParticipant = getOtherParticipant(chat);
            const isSelected = selectedChat?._id === chat._id;

            return (
              <div
                key={chat._id}
                onClick={() => handleChatSelect(chat)}
                className={`p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors ${
                  isSelected ? "bg-green-50 border-l-4 border-l-green-600" : ""
                }`}
              >
                <div className="flex items-center space-x-3">
                  {/* Avatar */}
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold">
                    {otherParticipant?.fullName?.charAt(0).toUpperCase() || "?"}
                  </div>

                  {/* Chat Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-medium text-gray-900 truncate">
                        {otherParticipant?.fullName || "Unknown User"}
                      </h3>
                      <span className="text-xs text-gray-500">
                        {formatLastMessageTime(chat.lastMessage?.createdAt)}
                      </span>
                    </div>

                    {/* Last Message */}
                    <p className="text-sm text-gray-600 truncate">
                      {chat.lastMessage?.content || "No messages yet"}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ChatSidebar;
