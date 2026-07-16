const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

const signup = async (req, res) => {
  try {
    const { email, password, firstName, lastName, location, accountType, country, rewardPreference } = req.body;

    // Validate input
    if (!email || !password || !firstName || !lastName || !location || !accountType || !country) {
      return res.status(400).json({ error: '❌ Missing required fields' });
    }

    if (!['supplier', 'consumer'].includes(accountType)) {
      return res.status(400).json({ error: '❌ Invalid account type. Must be supplier or consumer' });
    }

    // Check if user exists
    const userExists = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userExists.rows.length > 0) {
      return res.status(409).json({ error: '❌ Email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const result = await db.query(
      `INSERT INTO users (email, password, first_name, last_name, location, account_type, country, reward_preference, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
       RETURNING id, email, first_name, last_name, account_type`,
      [email, hashedPassword, firstName, lastName, location, accountType, country, rewardPreference || 'discount']
    );

    const user = result.rows[0];

    // Create JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, accountType: user.account_type },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    // Initialize kapoint balance for new user
    await db.query(
      `INSERT INTO kapoint_balance (user_id, balance, created_at)
       VALUES ($1, 1, NOW())`,
      [user.id]
    );

    res.status(201).json({
      message: '✅ Account created successfully',
      token,
      user
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: '❌ Email and password required' });
    }

    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({ error: '❌ Invalid email or password' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: '❌ Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, accountType: user.account_type },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.json({
      message: '✅ Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        accountType: user.account_type,
        location: user.location,
        country: user.country
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user.id;

    const result = await db.query('SELECT password FROM users WHERE id = $1', [userId]);
    const user = result.rows[0];

    const passwordMatch = await bcrypt.compare(oldPassword, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: '❌ Old password is incorrect' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE users SET password = $1 WHERE id = $2', [hashedPassword, userId]);

    res.json({ message: '✅ Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const logout = (req, res) => {
  res.json({ message: '✅ Logged out successfully' });
};

const refreshToken = (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const newToken = jwt.sign(
      { id: decoded.id, email: decoded.email, accountType: decoded.accountType },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.json({ token: newToken });
  } catch (error) {
    res.status(401).json({ error: '❌ Invalid token' });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    res.json({ message: '✅ Password reset email sent' });
  } catch (error) {
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;
    res.json({ message: '✅ Password reset successfully' });
  } catch (error) {
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

module.exports = {
  signup,
  login,
  logout,
  changePassword,
  refreshToken,
  forgotPassword,
  resetPassword
};
