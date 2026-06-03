import express from 'express';
import { getHomepageSections, search, getMovieById } from '../controllers/movieController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/homepage', getHomepageSections);
router.get('/search', search);
router.get('/:id', getMovieById);

export default router;
