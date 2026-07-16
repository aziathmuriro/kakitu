const express = require('express');
const router = express.Router();
const locationController = require('../controllers/locationController');

// Public routes
router.post('/search', locationController.searchLocation);
router.post('/verify', locationController.verifyLocation);
router.get('/country/:code', locationController.getCountryInfo);
router.post('/geocode', locationController.geocodeAddress);

module.exports = router;
