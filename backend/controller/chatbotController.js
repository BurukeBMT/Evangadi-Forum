const dbConnection = require("../db/dbConfig");
const { StatusCodes } = require("http-status-codes");
const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Function to generate AI-powered responses
async function generateBotResponse(userMessage) {
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant for the Evangadi Forum, a Q&A platform for developers and learners. Help users with forum navigation, asking questions, answering questions, account management, and general guidance. Be friendly, concise, and provide step-by-step instructions when needed. If the user asks about technical topics, provide accurate information but encourage them to post questions on the forum for community help."
        },
        {
          role: "user",
          content: userMessage
        }
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    return completion.choices[0].message.content.trim();
  } catch (error) {
    console.error("Error generating bot response:", error.message);
    // Fallback to basic responses if OpenAI fails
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
