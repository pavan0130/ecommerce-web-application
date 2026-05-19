// ============================================================
// db.js - PostgreSQL connection using the `pg` package.
// Uses raw SQL only — no ORM.
// ============================================================
const { Pool } = require('pg');
const fs = require('fs');
const bcrypt = require('bcrypt');
const path = require('path');
require('dotenv').config();

// DATABASE_URL format: postgresql://user:password@host:port/dbname
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Apply schema.sql on first connection so the app is self-bootstrapping.
async function initDatabase() {
  try {
    // Apply schema tables
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    await pool.query(schema);
    console.log('✔ Database schema ready');

    // Create default admin account with properly hashed password
    const adminHash = await bcrypt.hash('admin123', 10);
    await pool.query(
      `INSERT INTO users (username, email, password_hash, role)
       SELECT 'admin', 'admin@example.com', $1, 'admin'
       WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@example.com')`,
      [adminHash]
    );
    console.log('✔ Admin account ready (admin@example.com / admin123)');

    // Run seed data (sample products)
    const seedPath = path.join(__dirname, 'seed.sql');
    const seed = fs.readFileSync(seedPath, 'utf8');
    await pool.query(seed);
    console.log('✔ Seed data loaded');
  } catch (err) {
    console.error('✘ Failed to initialize database:', err.message);
  }
}

module.exports = { pool, initDatabase };
