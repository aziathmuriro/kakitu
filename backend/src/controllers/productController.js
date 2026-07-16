const db = require('../config/database');

const getAllProducts = async (req, res) => {
  try {
    const { page = 1, limit = 20, tag, search } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM products WHERE active = true';
    let queryParams = [];
    let paramCount = 1;

    if (tag) {
      query += ` AND tags @> ARRAY[$${paramCount}::text]`;
      queryParams.push(tag);
      paramCount++;
    }

    if (search) {
      query += ` AND (title ILIKE $${paramCount} OR description ILIKE $${paramCount + 1})`;
      queryParams.push(`%${search}%`, `%${search}%`);
      paramCount += 2;
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    queryParams.push(limit, offset);

    const result = await db.query(query, queryParams);
    res.json(result.rows);
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT p.*, u.first_name, u.last_name, u.username, u.account_type
       FROM products p
       JOIN users u ON p.supplier_id = u.id
       WHERE p.id = $1 AND p.active = true`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: '❌ Product not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const getSupplierProducts = async (req, res) => {
  try {
    const { supplierId } = req.params;
    const result = await db.query(
      'SELECT * FROM products WHERE supplier_id = $1 AND active = true ORDER BY created_at DESC',
      [supplierId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get supplier products error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const createProduct = async (req, res) => {
  try {
    const supplierId = req.user.id;
    const { title, description, price, tags, images, stock } = req.body;

    if (!title || !description || !price) {
      return res.status(400).json({ error: '❌ Missing required fields' });
    }

    const result = await db.query(
      `INSERT INTO products (supplier_id, title, description, price, tags, images, stock, active, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, true, NOW())
       RETURNING *`,
      [supplierId, title, description, price, tags || [], images || [], stock || 0]
    );

    res.status(201).json({
      message: '✅ Product created successfully',
      product: result.rows[0]
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const supplierId = req.user.id;
    const { title, description, price, tags, images, stock } = req.body;

    const product = await db.query('SELECT supplier_id FROM products WHERE id = $1', [id]);
    if (product.rows.length === 0) {
      return res.status(404).json({ error: '❌ Product not found' });
    }
    
    if (product.rows[0].supplier_id !== supplierId) {
      return res.status(403).json({ error: '🚫 Not authorized to update this product' });
    }

    const result = await db.query(
      `UPDATE products
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           price = COALESCE($3, price),
           tags = COALESCE($4, tags),
           images = COALESCE($5, images),
           stock = COALESCE($6, stock)
       WHERE id = $7
       RETURNING *`,
      [title, description, price, tags, images, stock, id]
    );

    res.json({
      message: '✅ Product updated successfully',
      product: result.rows[0]
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const supplierId = req.user.id;

    const product = await db.query('SELECT supplier_id FROM products WHERE id = $1', [id]);
    if (product.rows.length === 0) {
      return res.status(404).json({ error: '❌ Product not found' });
    }
    
    if (product.rows[0].supplier_id !== supplierId) {
      return res.status(403).json({ error: '🚫 Not authorized to delete this product' });
    }

    await db.query('UPDATE products SET active = false WHERE id = $1', [id]);
    res.json({ message: '✅ Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  getSupplierProducts,
  createProduct,
  updateProduct,
  deleteProduct
};
