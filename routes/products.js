// ============================================================
// routes/products.js - Product CRUD with role-based access.
// Admin: create, update, delete products.
// All users: view, search, filter products.
// ============================================================
const express = require('express');
const { pool } = require('../db');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// GET /api/products - View products (anyone authenticated)
// Supports ?search=keyword and ?category=CategoryName
router.get('/', authMiddleware, async (req, res) => {
  const { search, category } = req.query;

  try {
    let query = `SELECT * FROM products WHERE 1=1`;
    const params = [];
    let idx = 1;

    if (search) {
      query += ` AND (LOWER(name) LIKE LOWER($${idx}) OR LOWER(description) LIKE LOWER($${idx}))`;
      params.push(`%${search}%`);
      idx++;
    }

    if (category) {
      query += ` AND LOWER(category) = LOWER($${idx})`;
      params.push(category);
      idx++;
    }

    query += ` ORDER BY created_at DESC`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('GET /api/products error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/products/categories - Get unique categories
router.get('/categories', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT DISTINCT category FROM products ORDER BY category`
    );
    res.json(result.rows.map(r => r.category));
  } catch (err) {
    console.error('GET /api/products/categories error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/products - Add product (admin only)
router.post('/', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  const { name, description, price, image_url, category, stock } = req.body || {};

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Product name is required' });
  }
  if (price === undefined || price === null || Number(price) < 0) {
    return res.status(400).json({ error: 'Valid price is required' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO products (name, description, price, image_url, category, stock)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        name.trim(),
        description || null,
        Number(price),
        image_url || null,
        category || 'Uncategorized',
        Math.max(0, Number(stock) || 0),
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('POST /api/products error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/products/:id - Update product (admin only)
router.put('/:id', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  const { id } = req.params;
  const { name, description, price, image_url, category, stock } = req.body || {};

  try {
    const result = await pool.query(
      `UPDATE products
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           price = COALESCE($3, price),
           image_url = COALESCE($4, image_url),
           category = COALESCE($5, category),
           stock = COALESCE($6, stock)
       WHERE id = $7
       RETURNING *`,
      [
        name || null,
        description || null,
        price !== undefined ? Number(price) : null,
        image_url || null,
        category || null,
        stock !== undefined ? Number(stock) : null,
        id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('PUT /api/products error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/products/:id - Delete product (admin only)
router.delete('/:id', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `DELETE FROM products WHERE id = $1 RETURNING id`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ success: true, id: Number(id) });
  } catch (err) {
    console.error('DELETE /api/products error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
