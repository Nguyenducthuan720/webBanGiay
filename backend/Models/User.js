import { pool } from "../config/database.js";

const columns = 'id::text AS id, name, email, role, created_at AS "createdAt"';

export default {
  async findByEmail(email) {
    const { rows } = await pool.query(
      `SELECT ${columns}, password, session_version FROM users WHERE email = lower(trim($1))`,
      [email],
    );
    return rows[0];
  },

  async findById(id) {
    const { rows } = await pool.query(`SELECT ${columns},session_version FROM users WHERE id = $1`, [
      id,
    ]);
    return rows[0];
  },

  async create({ name, email, password, role = "user" }) {
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password, role) VALUES ($1, lower(trim($2)), $3, $4)
       ON CONFLICT (email) DO NOTHING RETURNING ${columns}`,
      [name.trim(), email, password, role],
    );
    return rows[0];
  },
};
