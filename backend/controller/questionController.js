de const dbConnection = require("../db/dbConfig");

// Create Question
async function createQuestion(req, res) {
  const { title, question_description, tag } = req.body; // ✅ include tag
  const userid = req.user?.userid; // ✅ comes from auth middleware

  if (!title || !question_description) {
    return res.status(400).json({
      error: "Bad Request",
      message: "Please provide title and description",
    });
  }

  if (!userid) {
    return res.status(401).json({
      error: "Unauthorized",
      message: "User ID is missing from token",
    });
  }

  try {
    let tag_id = null;
    if (tag) {
      // Get or create tag
      let [existingTag] = await dbConnection.query(
        "SELECT tag_id FROM tags WHERE name = ?",
        [tag]
      );
      if (existingTag.length === 0) {
        [existingTag] = await dbConnection.query(
          "INSERT INTO tags (name) VALUES (?)",
          [tag]
        );
        tag_id = existingTag.insertId;
      } else {
        tag_id = existingTag[0].tag_id;
      }
    }

    await dbConnection.query(
      "INSERT INTO questionTable (user_id, title, question_description, tag_id) VALUES (?, ?, ?, ?)",
      [userid, title, question_description, tag_id]
    );

    res.status(201).json({
      message: "Question created successfully",
    });
  } catch (err) {
    console.error("DB Error:", err.message);
    res.status(500).json({
      error: "Internal Server Error",
      message: "An unexpected error occurred.",
    });
  }
}

// Get all questions
async function getAllQuestion(req, res) {
  try {
    // Remove userid parameter since we're getting ALL questions
    const [rows] = await dbConnection.query(
      `SELECT
        q.question_id,
        q.title,
        q.question_description,
        t.name as tag,
        q.createdAt,
        q.user_id,
        u.user_name
      FROM questionTable q
      INNER JOIN userTable u ON q.user_id = u.user_id
      LEFT JOIN tags t ON q.tag_id = t.tag_id
      ORDER BY q.createdAt DESC`
      // Remove [userid] parameter
    );

    res.status(200).json(rows);
  } catch (err) {
    console.error("Error in getAllQuestion:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
}

// Get a single question by ID
async function getSingleQuestion(req, res) {
  const { question_id } = req.params;
  // Remove userid since we don't need it for filtering

  try {
    const [rows] = await dbConnection.query(
      `SELECT
        q.question_id,
        q.title,
        q.question_description,
        t.name as tag,
        q.createdAt,
        q.user_id,
        u.user_name
      FROM questionTable q
      INNER JOIN userTable u ON q.user_id = u.user_id
      LEFT JOIN tags t ON q.tag_id = t.tag_id
      WHERE q.question_id = ?`,
      [question_id] // Remove userid from parameters
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Question not found" });
    }

    res.status(200).json(rows[0]);
  } catch (err) {
    console.error("Error in getSingleQuestion:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
}

// Update a question by ID (only owner can update)
async function updateQuestion(req, res) {
  const { question_id } = req.params;
  const { title, question_description, tag } = req.body;
  const userid = req.user?.userid;

  console.log("Updating question:", question_id, "by user:", userid);

  try {
    const [existing] = await dbConnection.query(
      `SELECT * FROM questionTable WHERE question_id = ?`,
      [question_id]
    );

    console.log("Found question:", existing);

    if (existing.length === 0) {
      return res.status(404).json({ message: "Question not found" });
    }

    // Check ownership clearly
    if (parseInt(existing[0].user_id, 10) !== parseInt(userid, 10)) {
      return res.status(403).json({
        message: `You are not authorized to update this question. (Owner: ${existing[0].user_id}, Your ID: ${userid})`,
      });
    }

    let tag_id = existing[0].tag_id;
    if (tag) {
      // Get or create tag
      let [existingTag] = await dbConnection.query(
        "SELECT tag_id FROM tags WHERE name = ?",
        [tag]
      );
      if (existingTag.length === 0) {
        [existingTag] = await dbConnection.query(
          "INSERT INTO tags (name) VALUES (?)",
          [tag]
        );
        tag_id = existingTag.insertId;
      } else {
        tag_id = existingTag[0].tag_id;
      }
    }

    await dbConnection.query(
      `UPDATE questionTable
       SET title = ?, question_description = ?, tag_id = ?
       WHERE question_id = ?`,
      [title, question_description, tag_id, question_id]
    );

    res.status(200).json({ message: "Question updated successfully" });
  } catch (err) {
    console.error("Error in updateQuestion:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
}

// Delete a question by ID (only owner can delete)
async function deleteQuestion(req, res) {
  const { question_id } = req.params;
  const userid = req.user?.userid; // Add optional chaining

  if (!userid) {
    return res.status(401).json({ message: "User not authenticated" });
  }

  try {
    // Check if question exists
    const [existing] = await dbConnection.query(
      `SELECT * FROM questionTable WHERE question_id = ?`,
      [question_id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: "Question not found" });
    }

    // Check ownership
    if (parseInt(existing[0].user_id, 10) !== parseInt(userid, 10)) {
      return res.status(403).json({
        message: `You are not authorized to delete this question. (Owner: ${existing[0].user_id}, Your ID: ${userid})`,
      });
    }

    // Delete the question
    await dbConnection.query(
      `DELETE FROM questionTable WHERE question_id = ?`,
      [question_id]
    );

    res.status(200).json({ message: "Question deleted successfully" });
  } catch (err) {
    console.error("Error in deleteQuestion:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
}

// New function to get questions grouped by tags
async function getQuestionsByTags(req, res) {
  try {
    const [rows] = await dbConnection.query(`
      SELECT
        t.name AS tag_name,
        COUNT(q.question_id) AS question_count,
        JSON_ARRAYAGG(
          JSON_OBJECT(
            'question_id', q.question_id,
            'title', q.title,
            'question_description', q.question_description,
            'createdAt', q.createdAt,
            'user_name', u.user_name
          )
        ) AS questions
      FROM tags t
      LEFT JOIN questionTable q ON t.tag_id = q.tag_id
      LEFT JOIN userTable u ON q.user_id = u.user_id
      GROUP BY t.tag_id, t.name
      ORDER BY question_count DESC
    `);

    res.status(200).json(rows);
  } catch (err) {
    console.error("Error in getQuestionsByTags:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
}

async function getQuestionsByTags(req, res) {
  try {
    const [rows] = await dbConnection.query(
      `SELECT 
        t.tag_id, 
        t.name as tag_name, 
        COUNT(q.question_id) as question_count 
      FROM tags t 
      LEFT JOIN questionTable q ON t.tag_id = q.tag_id 
      GROUP BY t.tag_id, t.name 
      ORDER BY question_count DESC`
    );
    res.status(200).json(rows);
  } catch (err) {
    console.error("Error in getQuestionsByTags:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
}

async function getQuestionsByTag(req, res) {
  const { tag_name } = req.params;
  try {
    const [rows] = await dbConnection.query(
      `SELECT
        q.question_id,
        q.title,
        q.question_description,
        t.name as tag,
        q.createdAt,
        q.user_id,
        u.user_name,
        a.answer_id,
        a.answer,
        a.createdAt as answer_createdAt,
        au.user_name as answer_user_name
      FROM questionTable q
      INNER JOIN tags t ON q.tag_id = t.tag_id
      INNER JOIN userTable u ON q.user_id = u.user_id
      LEFT JOIN answerTable a ON q.question_id = a.question_id
      LEFT JOIN userTable au ON a.user_id = au.user_id
      WHERE t.name = ?
      ORDER BY q.createdAt DESC, a.createdAt DESC`,
      [tag_name]
    );
    res.status(200).json(rows);
  } catch (err) {
    console.error("Error in getQuestionsByTag:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
}

module.exports = { createQuestion, getAllQuestion, getSingleQuestion, updateQuestion, deleteQuestion, getQuestionsByTags, getQuestionsByTag };

