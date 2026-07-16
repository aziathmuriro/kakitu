const db = require('../config/database');

const search = async (req, res) => {
  try {
    const { query, type = 'all', limit = 20 } = req.query;

    if (!query) {
      return res.status(400).json({ error: '❌ Search query required' });
    }

    let results = { products: [], reels: [], users: [], tags: [] };

    if (type === 'all' || type === 'products') {
      const productResults = await db.query(
        `SELECT * FROM products WHERE (title ILIKE $1 OR description ILIKE $1) AND active = true LIMIT $2`,
        [`%${query}%`, limit]
      );
      results.products = productResults.rows;
    }

    if (type === 'all' || type === 'reels') {
      const reelResults = await db.query(
        `SELECT * FROM reels WHERE description ILIKE $1 LIMIT $2`,
        [`%${query}%`, limit]
      );
      results.reels = reelResults.rows;
    }

    if (type === 'all' || type === 'users') {
      const userResults = await db.query(
        `SELECT id, first_name, last_name, username, account_type FROM users WHERE (first_name ILIKE $1 OR last_name ILIKE $1 OR username ILIKE $1) LIMIT $2`,
        [`%${query}%`, limit]
      );
      results.users = userResults.rows;
    }

    if (type === 'all' || type === 'tags') {
      const tagResults = await db.query(
        `SELECT DISTINCT tag FROM (SELECT unnest(tags) as tag FROM products WHERE active = true) t WHERE tag ILIKE $1 LIMIT $2`,
        [`%${query}%`, limit]
      );
      results.tags = tagResults.rows.map(r => r.tag);
    }

    res.json({
      message: '✅ Search completed',
      query,
      results
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: '❌ Search failed' });
  }
};

const getTags = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT DISTINCT tag FROM (SELECT unnest(tags) as tag FROM products WHERE active = true) t ORDER BY tag ASC`
    );
    
    const tags = result.rows.map(r => r.tag);
    res.json({
      message: '✅ Tags retrieved',
      tags,
      count: tags.length
    });
  } catch (error) {
    console.error('Get tags error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const getTrendingTags = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT tag, COUNT(*) as count FROM (SELECT unnest(tags) as tag FROM products WHERE active = true) t
       GROUP BY tag ORDER BY count DESC LIMIT 15`
    );
    
    res.json({
      message: '✅ Trending tags retrieved',
      trendingTags: result.rows
    });
  } catch (error) {
    console.error('Get trending tags error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

module.exports = {
  search,
  getTags,
  getTrendingTags
};
