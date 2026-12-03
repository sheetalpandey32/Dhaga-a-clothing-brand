import express from 'express';
import * as productController from '../controllers/productController.js';
import  { isAuthenticated, restrictTo } from '../middlewares/authRoles.js';

const router = express.Router();


router.get("/", productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.post("/", isAuthenticated, restrictTo("admin", "seller"), productController.createProduct);
router.put("/:id", isAuthenticated, restrictTo("admin", "seller"), productController.updateProduct);
router.delete("/:id", isAuthenticated, restrictTo("admin"), productController.deleteProduct);


export default router;