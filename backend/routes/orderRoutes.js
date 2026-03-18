import express from 'express';
import { getAllOrders, getOrderById, createOrder, updateOrderStatus, updateOrder } from '../controllers/orderController.js';

const router = express.Router();

router.get('/', getAllOrders);
router.get('/:id', getOrderById);
router.post('/', createOrder);
router.put('/:id', updateOrder);
router.patch('/:id/status', updateOrderStatus);

export default router;
