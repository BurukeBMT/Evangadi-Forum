const dbConnection = require("../db/dbConfig");
const { StatusCodes } = require("http-status-codes");

// Function to generate AI-powered responses
function generateBotResponse(userMessage) {
  const message = userMessage.toLowerCase();

  // Greeting responses
  if (message.match(/\b(hi|hello|hey|greetings)\b/)) {
    return "Hello! I'm the Evangadi Forum Assistant. I'm here to help you navigate the forum, answer questions, and provide guidance. How can I assist you today?";
  }

  // How to ask a question
  if (message.match(/\b(ask|post|create|submit)\b.*\b(question|query)\b/)) {
    return "To ask a question:\n1. Click on 'Ask Question' in the navigation menu\n2. Enter a descriptive title for your question\n3. Provide detailed description of your problem\n4. Add relevant tags (optional)\n5. Click 'Submit' to post your question\n\nMake sure to provide as much detail as possible to get better answers!";
  }

  // How to answer a question
  if (message.match(/\b(answer|respond|reply)\b.*\b(question)\b/)) {
    return "To answer a question:\n1. Browse questions on the Home page\n2. Click on any question to view details\n3. Read the question carefully\n4. Type your answer in the answer box\n5. Click 'Submit Answer'\n\nProvide clear, helpful answers to help the community!";
  }

  // Account/Login help
  if (message.match(/\b(login|sign in|account|register|signup)\b/)) {
    return "Account Help:\n• To create an account: Click 'Join' and fill in your details\n• To login: Click 'Sign In' and enter your credentials\n• Forgot password: Click 'Forgot Password' on the login page\n• Your account gives you access to ask questions, provide answers, and participate in the community!";
  }

  // Search help
  if (message.match(/\b(search|find|look for)\b/)) {
    return "To search for questions:\n• Browse all questions on the Home page\n• Use the search bar to filter questions by keywords\n• Click on any question to view full details and answers\n• Questions are sorted by most recent by default";
  }

  // Community guidelines
  if (message.match(/\b(rules|guidelines|policy|community)\b/)) {
    return "Community Guidelines:\n• Be respectful and professional\n• Ask clear, well-defined questions\n• Provide helpful, accurate answers\n• No spam or inappropriate content\n• Give credit where credit is due\n• Help create a positive learning environment!";
  }

  // Tags help
  if (message.match(/\b(tag|category|label)\b/)) {
    return "Tags help categorize questions and make them easier to find. When asking a question, you can add tags like 'javascript', 'react', 'python', etc. to help others find questions in their area of expertise.";
  }

  // Profile help
  if (message.match(/\b(profile|my questions|my answers)\b/)) {
    return "Profile Features:\n• View all your asked questions\n• See your provided answers\n• Edit or delete your content\n• Track your contributions to the community\n\nYour profile helps you manage your forum activity!";
  }

  // Notification/updates
  if (message.match(/\b(notification|alert|update|email)\b/)) {
    return "Currently, you can check for updates by visiting the Home page to see new questions and answers. Stay tuned for notification features in future updates!";
  }

  // General help
  if (message.match(/\b(help|support|how|what)\b/)) {
    return "I can help you with:\n• How to ask questions\n• How to answer questions\n• Account and login issues\n• Searching for questions\n• Community guidelines\n• Using tags\n\nJust ask me anything about using the Evangadi Forum!";
  }

  // Thank you
  if (message.match(/\b(thank|thanks|appreciate)\b/)) {
    return "You're welcome! I'm happy to help. If you have any other questions about using the forum, feel free to ask! 😊";
  }

  // Default response
  return "I'm here to help! I can assist you with:\n• Asking and answering questions\n• Navigating the forum\n• Account management\n• Community guidelines\n\nCould you please provide more details about what you need help with?";
}

// Get chat history for a user
async function getChatHistory(req, res) {
  const userId = req.user.user_id;
  const limit = req.query.limit ? parseInt(req.query.limit) : 50;

  try {
    const [messages] = await dbConnection.query(
      `SELECT message_id, user_id, message, is_bot, createdAt 
       FROM chatMessages 
       WHERE user_id = ? 
       ORDER BY createdAt DESC 
       LIMIT ?`,
      [userId, limit]
    );

    return res.status(StatusCodes.OK).json({
      messages: messages.reverse(), // Reverse to show oldest first
    });
  } catch (error) {
    console.error("Error fetching chat history:", error.message);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Failed to retrieve chat history",
    });
  }
}

// Send a message and get bot response
async function sendMessage(req, res) {
  const { message } = req.body;
  const userId = req.user.user_id;

  if (!message || message.trim() === "") {
    return res.status(StatusCodes.BAD_REQUEST).json({
      message: "Message cannot be empty",
    });
  }

  try {
    // Save user message
    const [userMessageResult] = await dbConnection.query(
      "INSERT INTO chatMessages (user_id, message, is_bot) VALUES (?, ?, ?)",
      [userId, message.trim(), false]
    );

    // Generate bot response
    const botResponse = generateBotResponse(message);

    // Save bot response
    const [botMessageResult] = await dbConnection.query(
      "INSERT INTO chatMessages (user_id, message, is_bot) VALUES (?, ?, ?)",
      [userId, botResponse, true]
    );

    return res.status(StatusCodes.CREATED).json({
      userMessage: {
        message_id: userMessageResult.insertId,
        message: message.trim(),
        is_bot: false,
        createdAt: new Date(),
      },
      botMessage: {
        message_id: botMessageResult.insertId,
        message: botResponse,
        is_bot: true,
        createdAt: new Date(),
      },
    });
  } catch (error) {
    console.error("Error sending message:", error.message);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Failed to send message",
    });
  }
}

// Delete chat history for a user
async function deleteChatHistory(req, res) {
  const userId = req.user.user_id;

  try {
    await dbConnection.query("DELETE FROM chatMessages WHERE user_id = ?", [
      userId,
    ]);

    return res.status(StatusCodes.OK).json({
      message: "Chat history cleared successfully",
    });
  } catch (error) {
    console.error("Error deleting chat history:", error.message);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Failed to clear chat history",
    });
  }
}

module.exports = {
  getChatHistory,
  sendMessage,
  deleteChatHistory,
};
