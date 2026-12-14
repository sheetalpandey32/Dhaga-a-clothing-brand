import express from 'express';
import multer from 'multer';
import * as productController from '../controllers/productController.js';
import { protect, restrictTo } from '../middlewares/authRoles.js';


const router = express.Router();
const upload = multer(); 

// Public routes
router.get('/', productController.getAllProducts);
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
  upload.single('image'),
  productController.createProduct
);
router.put('/:id', protect, restrictTo('admin'), productController.updateProduct);
router.delete('/:id', protect, restrictTo('admin'), productController.deleteProduct);


export default router;