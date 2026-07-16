const db = require('../config/database');

const getAllReels = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const result = await db.query(
      `SELECT r.*, u.first_name, u.last_name, u.username, p.title as product_title,
              (SELECT COUNT(*) FROM reel_likes WHERE reel_id = r.id) as likes_count,
              (SELECT COUNT(*) FROM reel_comments WHERE reel_id = r.id) as comments_count
       FROM reels r
       JOIN users u ON r.creator_id = u.id
       JOIN products p ON r.product_id = p.id
       ORDER BY r.created_at DESC LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get reels error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const getReelById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT r.*, u.first_name, u.last_name, u.username, u.account_type,
              (SELECT COUNT(*) FROM reel_likes WHERE reel_id = r.id) as likes_count,
              (SELECT COUNT(*) FROM reel_comments WHERE reel_id = r.id) as comments_count
       FROM reels r
       JOIN users u ON r.creator_id = u.id
       WHERE r.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: '❌ Reel not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get reel error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const createReel = async (req, res) => {
  try {
    const creatorId = req.user.id;
    const { videoUrl, description, productId, linkedProductIds } = req.body;

    if (!videoUrl || !productId) {
      return res.status(400).json({ error: '❌ Video URL and product ID required' });
    }

    const result = await db.query(
      `INSERT INTO reels (creator_id, product_id, linked_products, video_url, description, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       RETURNING *`,
      [creatorId, productId, linkedProductIds || [productId], videoUrl, description || '']
    );

    res.status(201).json({
      message: '✅ Reel created successfully',
      reel: result.rows[0]
    });
  } catch (error) {
    console.error('Create reel error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const updateReel = async (req, res) => {
  try {
    const { id } = req.params;
    const creatorId = req.user.id;
    const { description, videoUrl } = req.body;

    const reel = await db.query('SELECT creator_id FROM reels WHERE id = $1', [id]);
    if (reel.rows.length === 0) {
      return res.status(404).json({ error: '❌ Reel not found' });
    }
    
    if (reel.rows[0].creator_id !== creatorId) {
      return res.status(403).json({ error: '🚫 Not authorized to update this reel' });
    }

    const result = await db.query(
      `UPDATE reels
       SET description = COALESCE($1, description),
           video_url = COALESCE($2, video_url)
       WHERE id = $3
       RETURNING *`,
      [description, videoUrl, id]
    );

    res.json({
      message: '✅ Reel updated successfully',
      reel: result.rows[0]
    });
  } catch (error) {
    console.error('Update reel error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const deleteReel = async (req, res) => {
  try {
    const { id } = req.params;
    const creatorId = req.user.id;

    const reel = await db.query('SELECT creator_id FROM reels WHERE id = $1', [id]);
    if (reel.rows.length === 0) {
      return res.status(404).json({ error: '❌ Reel not found' });
    }
    
    if (reel.rows[0].creator_id !== creatorId) {
      return res.status(403).json({ error: '🚫 Not authorized to delete this reel' });
    }

    await db.query('DELETE FROM reels WHERE id = $1', [id]);
    res.json({ message: '✅ Reel deleted successfully' });
  } catch (error) {
    console.error('Delete reel error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const likeReel = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const existing = await db.query(
      'SELECT * FROM reel_likes WHERE reel_id = $1 AND user_id = $2',
      [id, userId]
    );

    if (existing.rows.length > 0) {
      await db.query('DELETE FROM reel_likes WHERE reel_id = $1 AND user_id = $2', [id, userId]);
      return res.json({ message: '👍 Reel unliked', liked: false });
    }

    await db.query(
      'INSERT INTO reel_likes (reel_id, user_id, created_at) VALUES ($1, $2, NOW())',
      [id, userId]
    );

    res.json({ message: '❤️ Reel liked', liked: true });
  } catch (error) {
    console.error('Like reel error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: '❌ Comment text required' });
    }

    const result = await db.query(
      `INSERT INTO reel_comments (reel_id, user_id, text, created_at)
       VALUES ($1, $2, $3, NOW())
       RETURNING *`,
      [id, userId, text]
    );

    res.status(201).json({
      message: '✅ Comment added',
      comment: result.rows[0]
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const getReelComments = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT c.*, u.first_name, u.last_name, u.username
       FROM reel_comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.reel_id = $1
       ORDER BY c.created_at DESC`,
      [id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get reel comments error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const saveReel = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const existing = await db.query(
      'SELECT * FROM saved_reels WHERE reel_id = $1 AND user_id = $2',
      [id, userId]
    );

    if (existing.rows.length > 0) {
      await db.query('DELETE FROM saved_reels WHERE reel_id = $1 AND user_id = $2', [id, userId]);
      return res.json({ message: '🛍️ Reel removed from bag', saved: false });
    }

    await db.query(
      'INSERT INTO saved_reels (reel_id, user_id, created_at) VALUES ($1, $2, NOW())',
      [id, userId]
    );

    res.json({ message: '🛍️ Reel saved to bag', saved: true });
  } catch (error) {
    console.error('Save reel error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

module.exports = {
  getAllReels,
  getReelById,
  createReel,
  updateReel,
  deleteReel,
  likeReel,
  addComment,
  getReelComments,
  saveReel
};
