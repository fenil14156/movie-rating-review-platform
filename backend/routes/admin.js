import express from 'express';
import { getDashboardStats, getUsers, toggleBanUser, getReviews } from '../controllers/adminController.js';
import { authenticate, authorizeAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/stats', authenticate, authorizeAdmin, getDashboardStats);
router.get('/users', authenticate, authorizeAdmin, getUsers);
router.put('/users/:userId/ban', authenticate, authorizeAdmin, toggleBanUser);
router.get('/reviews', authenticate, authorizeAdmin, getReviews);

export default router;
