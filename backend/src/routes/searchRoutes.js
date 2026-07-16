const express = require('express');
const router = express.Router();
const searchController = require('../controllers/searchController');

// Public routes
router.get('/', searchController.search);
router.get('/tags', searchController.getTags);
router.get('/trending', searchController.getTrendingTags);

module.exports = router;
