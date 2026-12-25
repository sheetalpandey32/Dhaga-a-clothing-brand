import express from 'express';
import * as orderController from '../controllers/orderController.js';
import { protect, restrictTo } from '../middlewares/authRoles.js';

const router = express.Router();

// Customer routes
router.get('/delivery-rates', orderController.getDeliveryRates);
router.post('/', protect, orderController.createOrder);
router.get('/mine', protect, orderController.getMyOrders);
router.patch('/:id/cancel', protect, orderController.cancelMyOrder);

// Admin routes
router.get('/', protect, restrictTo('admin'), orderController.getAllOrders);
router.patch('/:id/status', protect, restrictTo('admin'), orderController.updateOrderStatus);

export default router;