// ─── routes/userRoutes.js ────────────────────────────────────
const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const CookProfile = require('../models/CookProfile');

router.get('/favourites', protect, async (req, res) => {
  const user = await User.findById(req.user._id).populate('favouriteCooks');
  res.json({ success: true, favourites: user.favouriteCooks });
});

router.post('/favourites/:cookId', protect, async (req, res) => {
  const user = await User.findById(req.user._id);
  const cookId = req.params.cookId;
  const idx = user.favouriteCooks.indexOf(cookId);
  if (idx === -1) {
    user.favouriteCooks.push(cookId);
    await user.save();
    res.json({ success: true, action: 'added', message: 'Added to favourites' });
  } else {
    user.favouriteCooks.splice(idx, 1);
    await user.save();
    res.json({ success: true, action: 'removed', message: 'Removed from favourites' });
  }
});

module.exports = router;
