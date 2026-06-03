import express from 'express';
import { addToWatchlist, getWatchlist, updateWatchlistStatus, removeFromWatchlist } from '../controllers/watchlistController.js';
import { authenticate } from '../middleware/auth.js';
import { watchlistValidation } from '../middleware/validator.js';

const router = express.Router();

router.post('/', authenticate, watchlistValidation, addToWatchlist);
router.get('/', authenticate, getWatchlist);
router.put('/:entryId', authenticate, updateWatchlistStatus);
router.delete('/:entryId', authenticate, removeFromWatchlist);

export default router;
