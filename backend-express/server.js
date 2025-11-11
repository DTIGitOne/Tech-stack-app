const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const port_default = 5432;

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || port_default,
  database: process.env.DB_NAME || 'tasks',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password'
});

// Health check route
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'express-api' });
});

// Get all tasks for a tenant route
app.get('/api/tasks', async (req, res) => {
  const tenant = req.headers['x-tenant-id'] || 'default';
  try {
    const result = await pool.query(
      'SELECT * FROM tasks WHERE tenant_id = $1 ORDER BY created_at DESC',
      [tenant]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Create task route
app.post('/api/tasks', async (req, res) => {
  const tenant = req.headers['x-tenant-id'] || 'default';
  const { title, description } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO tasks (tenant_id, title, description) VALUES ($1, $2, $3) RETURNING *',
      [tenant, title, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Delete task route
app.delete('/api/tasks/:id', async (req, res) => {
  const tenant = req.headers['x-tenant-id'] || 'default';
  try {
    await pool.query(
      'DELETE FROM tasks WHERE id = $1 AND tenant_id = $2',
      [req.params.id, tenant]
    );
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Express API running on port ${PORT}`);
});