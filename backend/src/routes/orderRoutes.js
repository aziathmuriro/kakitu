const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authMiddleware } = require('../middleware/authMiddleware');

// Protected routes
router.post('/', authMiddleware, orderController.createOrder);
router.get('/', authMiddleware, orderController.getUserOrders);
router.get('/:id', authMiddleware, orderController.getOrderById);
router.put('/:id', authMiddleware, orderController.updateOrder);
router.post('/:id/cancel', authMiddleware, orderController.cancelOrder);
router.get('/:id/tracking', authMiddleware, orderController.getTrackingStatus);
router.post('/:id/verify', authMiddleware, orderController.verifyPurchase);

module.exports = router;
