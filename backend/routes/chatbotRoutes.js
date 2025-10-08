const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getChatHistory,
  sendMessage,
  deleteChatHistory,
} = require("../controller/chatbotController");

// All chatbot routes require authentication
router.use(authMiddleware);

// Get chat history
router.get("/history", getChatHistory);

// Send a message and get bot response
router.post("/message", sendMessage);

// Delete chat history
router.delete("/history", deleteChatHistory);

module.exports = router;
