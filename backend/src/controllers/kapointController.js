const db = require('../config/database');
const crypto = require('crypto');

// KAPOINT CONFIGURATION - SET YOUR PERCENTAGES HERE
const KAPOINT_CONFIG = {
  PRODUCT_EVALUATION_PERCENTAGE: parseFloat(process.env.KAPOINT_PE_PERCENTAGE) || 0.10,
  SALES_REWARD_PERCENTAGE: parseFloat(process.env.KAPOINT_SR_PERCENTAGE) || 0.05,
  PURCHASE_REWARD_PERCENTAGE: parseFloat(process.env.KAPOINT_PR_PERCENTAGE) || 0.03,
  INVITATION_REWARD_PERCENTAGE: parseFloat(process.env.KAPOINT_ICR_PERCENTAGE) || 0.02,
  BASE_PRICE: parseFloat(process.env.KAPOINT_PRICE_BASE) || 500
};

const getBalance = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await db.query(
      `SELECT balance FROM kapoint_balance WHERE user_id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: '❌ Kapoint balance not found' });
    }

    res.json({ balance: result.rows[0].balance });
  } catch (error) {
    console.error('Get balance error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const getKapointPrice = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT price FROM kapoint_market_value ORDER BY updated_at DESC LIMIT 1`
    );

    if (result.rows.length === 0) {
      return res.json({ price: KAPOINT_CONFIG.BASE_PRICE, currency: 'TZS' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get kapoint price error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const getTransactionHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 50 } = req.query;

    const result = await db.query(
      `SELECT * FROM kapoint_transactions WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2`,
      [userId, limit]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get transaction history error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const buyKapoints = async (req, res) => {
  try {
    const userId = req.user.id;
    const { amount, paymentMethod } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: '❌ Invalid amount' });
    }

    const paymentResult = await db.query(
      `INSERT INTO payments (user_id, amount, type, method, status, created_at)
       VALUES ($1, $2, 'kapoint_purchase', $3, 'pending', NOW())
       RETURNING id`,
      [userId, amount, paymentMethod]
    );

    res.json({
      message: '✅ Payment initiated',
      paymentId: paymentResult.rows[0].id,
      amount
    });
  } catch (error) {
    console.error('Buy kapoints error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const withdrawKapoints = async (req, res) => {
  try {
    const userId = req.user.id;
    const { amount, pin } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: '❌ Invalid amount' });
    }

    const pinResult = await db.query(
      `SELECT pin FROM kapoint_pin WHERE user_id = $1`,
      [userId]
    );

    if (pinResult.rows.length === 0) {
      return res.status(400).json({ error: '🔐 PIN not set. Please set PIN first.' });
    }

    const hashedPin = crypto.createHash('sha256').update(pin).digest('hex');
    if (hashedPin !== pinResult.rows[0].pin) {
      return res.status(401).json({ error: '❌ Invalid PIN' });
    }

    const balanceResult = await db.query(
      `SELECT balance FROM kapoint_balance WHERE user_id = $1`,
      [userId]
    );

    if (balanceResult.rows[0].balance < amount) {
      return res.status(400).json({ error: '❌ Insufficient kapoints' });
    }

    await db.query(
      `UPDATE kapoint_balance SET balance = balance - $1 WHERE user_id = $2`,
      [amount, userId]
    );

    await db.query(
      `INSERT INTO kapoint_transactions (user_id, type, amount, created_at)
       VALUES ($1, 'withdrawal', $2, NOW())`,
      [userId, amount]
    );

    res.json({ message: '✅ Withdrawal successful', amount });
  } catch (error) {
    console.error('Withdraw kapoints error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const transferKapoints = async (req, res) => {
  try {
    const userId = req.user.id;
    const { recipientId, amount, pin } = req.body;

    if (!recipientId || !amount || amount <= 0) {
      return res.status(400).json({ error: '❌ Invalid recipient or amount' });
    }

    const pinResult = await db.query(
      `SELECT pin FROM kapoint_pin WHERE user_id = $1`,
      [userId]
    );

    if (pinResult.rows.length === 0) {
      return res.status(400).json({ error: '🔐 PIN not set. Please set PIN first.' });
    }

    const hashedPin = crypto.createHash('sha256').update(pin).digest('hex');
    if (hashedPin !== pinResult.rows[0].pin) {
      return res.status(401).json({ error: '❌ Invalid PIN' });
    }

    const senderBalance = await db.query(
      `SELECT balance FROM kapoint_balance WHERE user_id = $1`,
      [userId]
    );

    if (senderBalance.rows[0].balance < amount) {
      return res.status(400).json({ error: '❌ Insufficient kapoints' });
    }

    await db.query(
      `UPDATE kapoint_balance SET balance = balance - $1 WHERE user_id = $2`,
      [amount, userId]
    );

    await db.query(
      `UPDATE kapoint_balance SET balance = balance + $1 WHERE user_id = $2`,
      [amount, recipientId]
    );

    await db.query(
      `INSERT INTO kapoint_transactions (user_id, type, amount, related_user, created_at)
       VALUES ($1, 'transfer_out', $2, $3, NOW())`,
      [userId, amount, recipientId]
    );

    await db.query(
      `INSERT INTO kapoint_transactions (user_id, type, amount, related_user, created_at)
       VALUES ($1, 'transfer_in', $2, $3, NOW())`,
      [recipientId, amount, userId]
    );

    res.json({ message: '✅ Transfer successful', amount, recipientId });
  } catch (error) {
    console.error('Transfer kapoints error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const setPin = async (req, res) => {
  try {
    const userId = req.user.id;
    const { pin } = req.body;

    if (!pin || pin.length !== 6 || !/^\d+$/.test(pin)) {
      return res.status(400).json({ error: '❌ PIN must be exactly 6 digits' });
    }

    const hashedPin = crypto.createHash('sha256').update(pin).digest('hex');

    const existing = await db.query(
      `SELECT * FROM kapoint_pin WHERE user_id = $1`,
      [userId]
    );

    if (existing.rows.length > 0) {
      await db.query(
        `UPDATE kapoint_pin SET pin = $1 WHERE user_id = $2`,
        [hashedPin, userId]
      );
    } else {
      await db.query(
        `INSERT INTO kapoint_pin (user_id, pin, created_at) VALUES ($1, $2, NOW())`,
        [userId, hashedPin]
      );
    }

    res.json({ message: '✅ PIN set successfully' });
  } catch (error) {
    console.error('Set PIN error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const verifyPin = async (req, res) => {
  try {
    const userId = req.user.id;
    const { pin } = req.body;

    const result = await db.query(
      `SELECT pin FROM kapoint_pin WHERE user_id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: '🔐 PIN not set' });
    }

    const hashedPin = crypto.createHash('sha256').update(pin).digest('hex');
    const isValid = hashedPin === result.rows[0].pin;

    res.json({ valid: isValid, message: isValid ? '✅ PIN verified' : '❌ Invalid PIN' });
  } catch (error) {
    console.error('Verify PIN error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const updateRewardPreference = async (req, res) => {
  try {
    const userId = req.user.id;
    const { preference } = req.body;

    if (!['discount', 'free_item'].includes(preference)) {
      return res.status(400).json({ error: '❌ Invalid preference. Must be discount or free_item' });
    }

    await db.query(
      `UPDATE users SET reward_preference = $1 WHERE id = $2`,
      [preference, userId]
    );

    res.json({ message: '✅ Reward preference updated', preference });
  } catch (error) {
    console.error('Update reward preference error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

module.exports = {
  getBalance,
  getKapointPrice,
  getTransactionHistory,
  buyKapoints,
  withdrawKapoints,
  transferKapoints,
  setPin,
  verifyPin,
  updateRewardPreference,
  KAPOINT_CONFIG // Export for reference
};
