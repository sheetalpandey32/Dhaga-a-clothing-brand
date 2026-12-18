import express from 'express';
import * as orderController from '../controllers/orderController';
import { protect, restrictTo } from '../middlewares/authRoles';

const router = express.Router();

// Customer routes
router.post('/', protect, orderController.createOrder);
router.get('/mine', protect, orderController.getMyOrders);
router.patch('/:id/cancel', protect, orderController.cancelMyOrder);

// Admin routes
router.get('/', protect, restrictTo('admin'), orderController.getAllOrders);
router.patch('/:id/status', protect, restrictTo('admin'), orderController.updateOrderStatus);

export default router;