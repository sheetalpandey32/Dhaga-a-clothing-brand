import express from 'express';
import * as productController from '../controllers/productController.js';
import { protect, restrictTo } from '../middlewares/authRoles.js';

const router = express.Router();

// Public routes
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);

// Admin-only routes
router.post('/', protect, restrictTo('user'), productController.createProduct);
router.put('/:id', protect, restrictTo('user'), productController.updateProduct);
router.delete('/:id', protect, restrictTo('user'), productController.deleteProduct);

export default router;