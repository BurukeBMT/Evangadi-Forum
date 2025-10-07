import { useState, useEffect, useRef } from "react";
import { FaRobot, FaTimes, FaPaperPlane, FaTrash } from "react-icons/fa";
import axiosInstance from "../../API/axios";
import styles from "./Chatbot.module.css";
import { toast } from "react-toastify";

function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingHistory, setIsFetchingHistory] = useState(false);
  const messagesEndRef = useRef(null);
  const token = localStorage.getItem("token");

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch chat history when chatbot opens
  useEffect(() => {
    if (isOpen && messages.length === 0 && token) {
      fetchChatHistory();
    }
  }, [isOpen]);

  // Fetch chat history
  const fetchChatHistory = async () => {
    setIsFetchingHistory(true);
    try {
      const { data } = await axiosInstance.get("/chatbot/history", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (data.messages && data.messages.length > 0) {
        setMessages(data.messages);
      } else {
        // Add welcome message if no history
        setMessages([
          {
            message_id: 0,
            message:
              "Hello! I'm the Evangadi Forum Assistant. I'm here to help you navigate the forum, answer questions, and provide guidance. How can I assist you today?",
            is_bot: true,
            createdAt: new Date().toISOString(),
          },
        ]);
      }
    } catch (error) {
      console.error("Error fetching chat history:", error);
      // Add welcome message on error
      setMessages([
        {
          message_id: 0,
          message:
            "Hello! I'm the Evangadi Forum Assistant. I'm here to help you navigate the forum, answer questions, and provide guidance. How can I assist you today?",
          is_bot: true,
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsFetchingHistory(false);
    }
  };

  // Send message
  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!inputMessage.trim()) {
      return;
    }

    const userMessage = inputMessage.trim();
    setInputMessage("");
    setIsLoading(true);

    // Add user message to UI immediately
    const tempUserMessage = {
      message_id: Date.now(),
      message: userMessage,
      is_bot: false,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMessage]);

    try {
      const { data } = await axiosInstance.post(
        "/chatbot/message",
        { message: userMessage },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Replace temp message with actual message from server and add bot response
      setMessages((prev) => {
        const filtered = prev.filter((msg) => msg.message_id !== tempUserMessage.message_id);
        return [...filtered, data.userMessage, data.botMessage];
      });
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message. Please try again.");
      // Remove the temporary message on error
      setMessages((prev) =>
        prev.filter((msg) => msg.message_id !== tempUserMessage.message_id)
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Clear chat history
  const handleClearHistory = async () => {
    if (window.confirm("Are you sure you want to clear your chat history?")) {
      try {
        await axiosInstance.delete("/chatbot/history", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        
        // Reset to welcome message
        setMessages([
          {
            message_id: 0,
            message:
              "Hello! I'm the Evangadi Forum Assistant. I'm here to help you navigate the forum, answer questions, and provide guidance. How can I assist you today?",
            is_bot: true,
            createdAt: new Date().toISOString(),
          },
        ]);
        toast.success("Chat history cleared successfully");
      } catch (error) {
        console.error("Error clearing chat history:", error);
        toast.error("Failed to clear chat history");
      }
    }
  };

  // Format timestamp
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <>
      {/* Chatbot Toggle Button */}
      <button
        className={`${styles.chatbotToggle} ${isOpen ? styles.hidden : ""}`}
        onClick={() => setIsOpen(true)}
        aria-label="Open chatbot"
      >
        <FaRobot />
      </button>

      {/* Chatbot Window */}
      {isOpen && (
        <div className={styles.chatbotWindow}>
          {/* Header */}
          <div className={styles.chatbotHeader}>
            <div className={styles.headerLeft}>
              <FaRobot className={styles.headerIcon} />
              <div>
                <h3>Forum Assistant</h3>
                <span className={styles.statusOnline}>● Online</span>
              </div>
            </div>
            <div className={styles.headerActions}>
              <button
                onClick={handleClearHistory}
                className={styles.clearButton}
                title="Clear chat history"
                aria-label="Clear chat history"
              >
                <FaTrash />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className={styles.closeButton}
                aria-label="Close chatbot"
              >
                <FaTimes />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className={styles.chatbotMessages}>
            {isFetchingHistory ? (
              <div className={styles.loadingHistory}>Loading chat history...</div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.message_id}
                  className={`${styles.message} ${
                    msg.is_bot ? styles.botMessage : styles.userMessage
                  }`}
                >
                  <div className={styles.messageContent}>
                    <p>{msg.message}</p>
                    <span className={styles.messageTime}>
                      {formatTime(msg.createdAt)}
                    </span>
                  </div>
                </div>
              ))
            )}
            {isLoading && (
              <div className={`${styles.message} ${styles.botMessage}`}>
                <div className={styles.messageContent}>
                  <div className={styles.typingIndicator}>
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form className={styles.chatbotInput} onSubmit={handleSendMessage}>
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Type your message..."
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !inputMessage.trim()}
              aria-label="Send message"
            >
              <FaPaperPlane />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

export default Chatbot;
