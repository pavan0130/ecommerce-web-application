// ============================================================
// routes/cart.js - Shopping cart CRUD operations.
// All routes require authentication.
// ============================================================
const express = require('express');
const { pool } = require('../db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Apply auth to all cart routes
router.use(authMiddleware);

// GET /api/cart - Get the user's cart with product details
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.id, c.product_id, c.quantity, p.name, p.price, p.image_url, p.stock
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = $1
       ORDER BY c.id`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('GET /api/cart error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/cart - Add item to cart (or update quantity if already in cart)
router.post('/', async (req, res) => {
  const { product_id, quantity } = req.body || {};
  const qty = Math.max(1, Number(quantity) || 1);

  if (!product_id) {
    return res.status(400).json({ error: 'Product ID is required' });
  }

  try {
    // Check if product exists and has stock
    const product = await pool.query(`SELECT * FROM products WHERE id = $1`, [product_id]);
    if (product.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // UPSERT: insert or update quantity if already in cart
    const result = await pool.query(
      `INSERT INTO cart (user_id, product_id, quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET quantity = cart.quantity + $3
       RETURNING id, user_id, product_id, quantity`,
      [req.user.id, product_id, qty]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('POST /api/cart error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/cart/:id - Update item quantity in cart
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body || {};
  const qty = Math.max(1, Number(quantity) || 1);

  try {
    const result = await pool.query(
      `UPDATE cart SET quantity = $1 WHERE id = $2 AND user_id = $3 RETURNING *`,
      [qty, id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cart item not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('PUT /api/cart error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/cart/:id - Remove item from cart
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `DELETE FROM cart WHERE id = $1 AND user_id = $2 RETURNING id`,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cart item not found' });
    }
    res.json({ success: true, id: Number(id) });
  } catch (err) {
    console.error('DELETE /api/cart error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
