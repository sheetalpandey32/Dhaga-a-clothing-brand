import express from 'express';
import * as productController from '../controllers/productController.js';
import { protect, restrictTo } from '../middlewares/authRoles.js';
import uploadImage from '../middlewares/upload.js';

const router = express.Router();

// Public routes
router.get('/', productController.getAllProducts);
router.get('/admin/all', protect, restrictTo('admin'), productController.getAdminProducts);
router.get('/:id', productController.getProductById);

// Admin-only routes
router.post(
  '/',
  (req, res, next) => {
    console.log('Content-Type:', req.headers['content-type']);
    next();
  },
  protect,
  restrictTo('admin'),
  uploadImage,
  productController.createProduct
);
router.put('/:id', protect, restrictTo('admin'),uploadImage, productController.updateProduct);
router.delete('/:id', protect, restrictTo('admin'), productController.deleteProduct);


export default router;