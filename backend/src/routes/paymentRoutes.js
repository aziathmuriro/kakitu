const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authMiddleware } = require('../middleware/authMiddleware');

// Protected routes
router.post('/stripe/create-intent', authMiddleware, paymentController.createStripeIntent);
router.post('/stripe/webhook', paymentController.handleStripeWebhook);
router.post('/paypal/create', authMiddleware, paymentController.createPaypalPayment);
router.get('/paypal/execute', authMiddleware, paymentController.executePaypalPayment);
router.get('/methods/:country', paymentController.getPaymentMethods);
router.post('/methods', authMiddleware, paymentController.addPaymentMethod);
router.put('/methods/:id', authMiddleware, paymentController.updatePaymentMethod);

module.exports = router;
