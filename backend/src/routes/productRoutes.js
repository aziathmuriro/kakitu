const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { supplierOnly } = require('../middleware/roleMiddleware');

// Public routes
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.get('/supplier/:supplierId', productController.getSupplierProducts);

// Supplier protected routes
router.post('/', authMiddleware, supplierOnly, productController.createProduct);
router.put('/:id', authMiddleware, supplierOnly, productController.updateProduct);
router.delete('/:id', authMiddleware, supplierOnly, productController.deleteProduct);

module.exports = router;
