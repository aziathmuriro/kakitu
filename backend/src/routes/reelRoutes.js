const express = require('express');
const router = express.Router();
const reelController = require('../controllers/reelController');
const { authMiddleware } = require('../middleware/authMiddleware');

// Public routes
router.get('/', reelController.getAllReels);
router.get('/:id', reelController.getReelById);
router.get('/:id/comments', reelController.getReelComments);

// Protected routes
router.post('/', authMiddleware, reelController.createReel);
router.put('/:id', authMiddleware, reelController.updateReel);
router.delete('/:id', authMiddleware, reelController.deleteReel);
router.post('/:id/like', authMiddleware, reelController.likeReel);
router.post('/:id/comment', authMiddleware, reelController.addComment);
router.post('/:id/save', authMiddleware, reelController.saveReel);

module.exports = router;
