// backend/index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json()); // parse application/json

const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || '',
  database: process.env.PGDATABASE || 'user_data',
  port: process.env.PGPORT ? Number(process.env.PGPORT) : 5432,
});

// Basic health check
app.get('/api/health', (req, res) => res.json({ ok: true }));

// Save user
app.post('/api/users', async (req, res) => {
  try {
    const { name, phone, email } = req.body;
    // simple validation
    if (!name || !phone || !email) {
      return res.status(400).json({ error: 'name, phone and email are required' });
    }

    const result = await pool.query(
      `INSERT INTO users (name, phone, email) VALUES ($1, $2, $3) RETURNING id, name, phone, email`,
      [name, phone, email] // parameterized -> prevents SQL injection
    );

    res.status(201).json({ user: result.rows[0] });
  } catch (err) {
    console.error('DB error', err);
    // unique email constraint? give nice message
    if (err.code === '23505') { // unique_violation
      return res.status(409).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Graceful shutdown (optional)
process.on('SIGINT', async () => {
  console.log('Shutting down...');
  await pool.end();
  process.exit();
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
