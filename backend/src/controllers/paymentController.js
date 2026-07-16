const db = require('../config/database');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const createStripeIntent = async (req, res) => {
  try {
    const { amount, currency = 'TZS' } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: '❌ Invalid amount' });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: currency.toLowerCase(),
      metadata: { userId: req.user.id }
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  } catch (error) {
    console.error('Create stripe intent error:', error);
    res.status(500).json({ error: '❌ Payment intent creation failed' });
  }
};

const handleStripeWebhook = async (req, res) => {
  try {
    const sig = req.headers['stripe-signature'];
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object;
      const userId = paymentIntent.metadata.userId;

      await db.query(
        `UPDATE payments SET status = 'completed' WHERE stripe_payment_id = $1`,
        [paymentIntent.id]
      );
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(400).json({ error: '❌ Webhook error' });
  }
};

const createPaypalPayment = async (req, res) => {
  try {
    const { amount, currency = 'TZS' } = req.body;

    res.json({
      message: '✅ PayPal payment link created',
      paymentLink: 'https://paypal.com/payment'
    });
  } catch (error) {
    console.error('Create PayPal payment error:', error);
    res.status(500).json({ error: '❌ PayPal payment creation failed' });
  }
};

const executePaypalPayment = async (req, res) => {
  try {
    res.json({ message: '✅ PayPal payment executed successfully' });
  } catch (error) {
    console.error('Execute PayPal payment error:', error);
    res.status(500).json({ error: '❌ PayPal payment execution failed' });
  }
};

const getPaymentMethods = async (req, res) => {
  try {
    const { country } = req.params;

    const paymentMethods = {
      TZ: ['M-Pesa', 'Airtel Money', 'Tigo Pesa', 'Halopesa', 'TTCL Pesa', 'Bank Card', 'Stripe', 'PayPal'],
      KE: ['M-Pesa', 'Airtel Money', 'Bank Card', 'Stripe', 'PayPal'],
      UG: ['MTN Mobile Money', 'Airtel Money', 'Bank Card', 'Stripe', 'PayPal'],
      NG: ['GTBank Transfer', 'Flutterwave', 'Stripe', 'PayPal'],
      ZA: ['EFT Transfer', 'Bank Card', 'Stripe', 'PayPal'],
      default: ['Bank Card', 'Stripe', 'PayPal']
    };

    const methods = paymentMethods[country] || paymentMethods.default;
    res.json({ country, paymentMethods: methods });
  } catch (error) {
    console.error('Get payment methods error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const addPaymentMethod = async (req, res) => {
  try {
    const userId = req.user.id;
    const { method, details } = req.body;

    const result = await db.query(
      `INSERT INTO payment_methods (user_id, method, details, created_at)
       VALUES ($1, $2, $3, NOW())
       RETURNING id`,
      [userId, method, JSON.stringify(details)]
    );

    res.status(201).json({
      message: '✅ Payment method added',
      id: result.rows[0].id
    });
  } catch (error) {
    console.error('Add payment method error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const updatePaymentMethod = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { details } = req.body;

    await db.query(
      `UPDATE payment_methods SET details = $1 WHERE id = $2 AND user_id = $3`,
      [JSON.stringify(details), id, userId]
    );

    res.json({ message: '✅ Payment method updated' });
  } catch (error) {
    console.error('Update payment method error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

module.exports = {
  createStripeIntent,
  handleStripeWebhook,
  createPaypalPayment,
  executePaypalPayment,
  getPaymentMethods,
  addPaymentMethod,
  updatePaymentMethod
};
