import express from 'express';
import { upsertRating, deleteRating, getUserRating } from '../controllers/ratingController.js';
import { authenticate } from '../middleware/auth.js';
import { ratingValidation } from '../middleware/validator.js';

const router = express.Router();

router.post('/', authenticate, ratingValidation, upsertRating);
router.delete('/:movieId', authenticate, deleteRating);
router.get('/user/:movieId', authenticate, getUserRating);

export default router;
