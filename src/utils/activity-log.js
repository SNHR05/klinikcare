const { pool } = require("../config/database");

async function writeLog({ userId, action }) {
  try {
    await pool.query(
      "INSERT INTO activity_logs (user_id, action, created_at) VALUES (?, ?, NOW())",
      [userId, action],
    );
  } catch (error) {
    console.warn("Activity log skipped:", error.message);
  }
}

module.exports = {
  writeLog,
};
