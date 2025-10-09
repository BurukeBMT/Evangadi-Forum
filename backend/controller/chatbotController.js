const dbConnection = require("../db/dbConfig");
const { StatusCodes } = require("http-status-codes");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// Function to generate AI-powered responses
async function generateBotResponse(userMessage) {
  try {
    const systemPrompt = `You are a helpful assistant for the Evangadi Forum, a Q&A platform for developers and learners. Help users with forum navigation, asking questions, answering questions, account management, and general guidance. Be friendly, concise, and provide step-by-step instructions when needed. Answer general technical questions directly and accurately. If appropriate, encourage users to post specific questions on the forum for community help.`;

    const prompt = `${systemPrompt}\n\nUser: ${userMessage}\n\nAssistant:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().trim();

    return text;
  } catch (error) {
    console.error("Error generating bot response:", error.message);
    // Fallback to basic responses if Gemini API fails
    const message = userMessage.toLowerCase();

    if (message.match(/\b(hi|hello|hey|greetings)\b/)) {
      return "Hello! I'm the Evangadi Forum Assistant. How can I help you today?";
    }

    if (message.match(/\b(help|support)\b/)) {
      return "I can help you with forum navigation, asking questions, and general guidance. What do you need help with?";
    }

    return "I'm here to help! Please ask me about using the Evangadi Forum or any questions you have.";
  }
}

// Get chat history for a user
async function getChatHistory(req, res) {
  const userId = req.user.userid;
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
  const userId = req.user.userid;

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
    const botResponse = await generateBotResponse(message);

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
  const userId = req.user.userid;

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
