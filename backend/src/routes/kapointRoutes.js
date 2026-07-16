const express = require('express');
const router = express.Router();
const kapointController = require('../controllers/kapointController');
const { authMiddleware } = require('../middleware/authMiddleware');

// Protected routes
router.get('/balance', authMiddleware, kapointController.getBalance);
router.get('/price', kapointController.getKapointPrice);
router.get('/history', authMiddleware, kapointController.getTransactionHistory);
router.post('/buy', authMiddleware, kapointController.buyKapoints);
router.post('/withdraw', authMiddleware, kapointController.withdrawKapoints);
router.post('/transfer', authMiddleware, kapointController.transferKapoints);
router.post('/set-pin', authMiddleware, kapointController.setPin);
router.post('/verify-pin', authMiddleware, kapointController.verifyPin);
router.put('/reward-preference', authMiddleware, kapointController.updateRewardPreference);

module.exports = router;
