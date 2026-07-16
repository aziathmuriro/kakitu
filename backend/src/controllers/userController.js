const db = require('../config/database');

const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await db.query(
      `SELECT id, email, first_name, last_name, username, location, country, account_type, phone, 
              detailed_address, contacts_public, reward_preference, created_at 
       FROM users WHERE id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: '❌ User not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { firstName, lastName, username, location, phone, detailedAddress, country } = req.body;

    const result = await db.query(
      `UPDATE users 
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           username = COALESCE($3, username),
           location = COALESCE($4, location),
           phone = COALESCE($5, phone),
           detailed_address = COALESCE($6, detailed_address),
           country = COALESCE($7, country)
       WHERE id = $8
       RETURNING id, email, first_name, last_name, username, location, account_type`,
      [firstName, lastName, username, location, phone, detailedAddress, country, userId]
    );

    res.json({
      message: '✅ Profile updated successfully',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const getPublicProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await db.query(
      `SELECT id, first_name, last_name, username, account_type, contacts_public, location 
       FROM users WHERE id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: '❌ User not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get public profile error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const getContacts = async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await db.query(
      `SELECT id, first_name, last_name, username, phone, email, location 
       FROM users WHERE id = $1 AND contacts_public = true`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: '❌ User or contacts not public' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const updatePrivacySettings = async (req, res) => {
  try {
    const userId = req.user.id;
    const { contactsPublic } = req.body;

    await db.query(
      'UPDATE users SET contacts_public = $1 WHERE id = $2',
      [contactsPublic, userId]
    );

    res.json({ message: '✅ Privacy settings updated' });
  } catch (error) {
    console.error('Update privacy settings error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const getRecommendations = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await db.query(
      `SELECT id, title, description, price, image_url FROM products 
       WHERE active = true
       ORDER BY created_at DESC LIMIT 10`
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get recommendations error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getPublicProfile,
  getContacts,
  updatePrivacySettings,
  getRecommendations
};
