const db = require('../config/database');

const createOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId, quantity, shippingAddress, recipientAddress, paymentMethod, isPrivate } = req.body;

    if (!productId || !quantity || quantity <= 0) {
      return res.status(400).json({ error: '❌ Invalid product or quantity' });
    }

    const product = await db.query('SELECT * FROM products WHERE id = $1', [productId]);
    if (product.rows.length === 0) {
      return res.status(404).json({ error: '❌ Product not found' });
    }

    const totalPrice = product.rows[0].price * quantity;

    const result = await db.query(
      `INSERT INTO orders (buyer_id, product_id, quantity, total_price, shipping_address, recipient_address, payment_method, is_private, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending', NOW())
       RETURNING *`,
      [userId, productId, quantity, totalPrice, shippingAddress, recipientAddress || null, paymentMethod, isPrivate || false]
    );

    res.status(201).json({
      message: '✅ Order created successfully',
      order: result.rows[0]
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, limit = 50 } = req.query;

    let query = 'SELECT * FROM orders WHERE buyer_id = $1';
    let params = [userId];

    if (status) {
      query += ' AND status = $2';
      params.push(status);
    }

    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1}`;
    params.push(limit);

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = await db.query(
      `SELECT * FROM orders WHERE id = $1 AND buyer_id = $2`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: '❌ Order not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const updateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { status, shippingAddress } = req.body;

    const order = await db.query(
      `SELECT buyer_id FROM orders WHERE id = $1`,
      [id]
    );

    if (order.rows.length === 0) {
      return res.status(404).json({ error: '❌ Order not found' });
    }

    if (order.rows[0].buyer_id !== userId) {
      return res.status(403).json({ error: '🚫 Not authorized to update this order' });
    }

    const result = await db.query(
      `UPDATE orders
       SET status = COALESCE($1, status),
           shipping_address = COALESCE($2, shipping_address)
       WHERE id = $3
       RETURNING *`,
      [status, shippingAddress, id]
    );

    res.json({
      message: '✅ Order updated successfully',
      order: result.rows[0]
    });
  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const order = await db.query(
      `SELECT buyer_id, status FROM orders WHERE id = $1`,
      [id]
    );

    if (order.rows.length === 0) {
      return res.status(404).json({ error: '❌ Order not found' });
    }

    if (order.rows[0].buyer_id !== userId) {
      return res.status(403).json({ error: '🚫 Not authorized to cancel this order' });
    }

    if (order.rows[0].status !== 'pending') {
      return res.status(400).json({ error: '❌ Cannot cancel order in current status' });
    }

    await db.query('UPDATE orders SET status = $1 WHERE id = $2', ['cancelled', id]);
    res.json({ message: '✅ Order cancelled successfully' });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const getTrackingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const order = await db.query(
      `SELECT buyer_id FROM orders WHERE id = $1`,
      [id]
    );

    if (order.rows.length === 0) {
      return res.status(404).json({ error: '❌ Order not found' });
    }

    if (order.rows[0].buyer_id !== userId) {
      return res.status(403).json({ error: '🚫 Not authorized to view this tracking' });
    }

    const result = await db.query(
      `SELECT * FROM order_tracking WHERE order_id = $1 ORDER BY updated_at DESC`,
      [id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get tracking status error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const verifyPurchase = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const order = await db.query(
      `SELECT buyer_id, status FROM orders WHERE id = $1`,
      [id]
    );

    if (order.rows.length === 0) {
      return res.status(404).json({ error: '❌ Order not found' });
    }

    if (order.rows[0].buyer_id !== userId) {
      return res.status(403).json({ error: '🚫 Not authorized to verify this order' });
    }

    if (order.rows[0].status !== 'delivered') {
      return res.status(400).json({ error: '❌ Order must be delivered to verify purchase' });
    }

    await db.query(
      `UPDATE orders SET verified = true WHERE id = $1`,
      [id]
    );

    res.json({ message: '✅ Purchase verified successfully' });
  } catch (error) {
    console.error('Verify purchase error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getOrderById,
  updateOrder,
  cancelOrder,
  getTrackingStatus,
  verifyPurchase
};
