const dbConnection = require("../db/dbConfig");

// Get all tags
async function getAllTags(req, res) {
  try {
    const [rows] = await dbConnection.query(
      "SELECT tag_id, name, description, usage_count FROM tags ORDER BY usage_count DESC, name ASC"
    );
    res.status(200).json(rows);
  } catch (err) {
    console.error("Error fetching tags:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
}

// Create a new tag if it doesn't exist
async function createTag(req, res) {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({ error: "Tag name is required" });
  }

  try {
    // Check if tag exists
    const [existing] = await dbConnection.query(
      "SELECT * FROM tags WHERE name = ?",
      [name]
    );

    if (existing.length > 0) {
      return res.status(200).json(existing[0]);
    }

    // Insert new tag
    const [result] = await dbConnection.query(
      "INSERT INTO tags (name, description) VALUES (?, ?)",
      [name, description || null]
    );

    const newTag = {
      tag_id: result.insertId,
      name,
      description: description || null,
      usage_count: 0,
    };

    res.status(201).json(newTag);
