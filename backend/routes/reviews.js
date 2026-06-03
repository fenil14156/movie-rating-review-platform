import express from 'express';
import { createReview, updateReview, deleteReview, getMovieReviews, toggleLikeReview, adminDeleteReview } from '../controllers/reviewController.js';
import { authenticate, authorizeAdmin } from '../middleware/auth.js';
import { reviewValidation } from '../middleware/validator.js';

const router = express.Router();

router.post('/', authenticate, reviewValidation, createReview);
router.put('/:reviewId', authenticate, reviewValidation, updateReview);
router.delete('/:reviewId', authenticate, deleteReview);
router.get('/movie/:movieId', getMovieReviews);
router.post('/:reviewId/like', authenticate, toggleLikeReview);
router.delete('/:reviewId/admin', authenticate, authorizeAdmin, adminDeleteReview);

export default router;
