const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authMiddleware } = require('../middleware/authMiddleware');

// Protected routes
router.get('/profile', authMiddleware, userController.getProfile);
router.put('/profile', authMiddleware, userController.updateProfile);
router.get('/profile/:userId', userController.getPublicProfile);
router.get('/contacts/:userId', userController.getContacts);
router.put('/privacy-settings', authMiddleware, userController.updatePrivacySettings);
router.get('/recommendations', authMiddleware, userController.getRecommendations);

module.exports = router;
