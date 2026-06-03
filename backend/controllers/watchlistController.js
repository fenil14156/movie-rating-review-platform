import Watchlist from '../models/Watchlist.js';

export const addToWatchlist = async (req, res) => {
  try {
    const { tmdbId, title, poster, status } = req.body;
    const userId = req.user._id;

    const existingEntry = await Watchlist.findOne({ userId, tmdbId });
    if (existingEntry) {
      return res.status(409).json({ error: 'Movie already in watchlist' });
    }

    const entry = await Watchlist.create({
      userId,
      tmdbId,
      title,
      poster,
      status: status || 'want_to_watch'
    });

    res.status(201).json(entry);
  } catch (error) {
    console.error('Error adding to watchlist:', error);
    res.status(500).json({ error: 'Server error adding to watchlist' });
  }
};

export const getWatchlist = async (req, res) => {
  try {
    const userId = req.user._id;
    const { status } = req.query;

    const filter = { userId };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const watchlist = await Watchlist.find(filter).sort({ createdAt: -1 });
    res.json(watchlist);
  } catch (error) {
    console.error('Error fetching watchlist:', error);
    res.status(500).json({ error: 'Server error fetching watchlist' });
  }
};

export const updateWatchlistStatus = async (req, res) => {
  try {
    const { entryId } = req.params;
    const { status } = req.body;
    const userId = req.user._id;

    const entry = await Watchlist.findOneAndUpdate(
      { _id: entryId, userId },
      { status },
      { new: true, runValidators: true }
    );

    if (!entry) {
      return res.status(404).json({ error: 'Watchlist entry not found' });
    }

    res.json(entry);
  } catch (error) {
    console.error('Error updating watchlist status:', error);
    res.status(500).json({ error: 'Server error updating watchlist status' });
  }
};

export const removeFromWatchlist = async (req, res) => {
  try {
    const { entryId } = req.params;
    const userId = req.user._id;

    const entry = await Watchlist.findOneAndDelete({ _id: entryId, userId });
    if (!entry) {
      return res.status(404).json({ error: 'Watchlist entry not found' });
    }

    res.json({ message: 'Removed from watchlist' });
  } catch (error) {
    console.error('Error removing from watchlist:', error);
    res.status(500).json({ error: 'Server error removing from watchlist' });
  }
};
