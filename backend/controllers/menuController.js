// ─── menuController.js ──────────────────────────────────────
const MenuItem    = require('../models/MenuItem');
const CookProfile = require('../models/CookProfile');

exports.getMenuByCook = async (req, res) => {
  const items = await MenuItem.find({ cook: req.params.cookId, isAvailable: true });
  res.json({ success: true, items });
};

exports.addMenuItem = async (req, res) => {
  const cook = await CookProfile.findOne({ user: req.user._id });
  if (!cook) return res.status(404).json({ success: false, message: 'Cook profile not found.' });
  const item = await MenuItem.create({ ...req.body, cook: cook._id });
  res.status(201).json({ success: true, item });
};

exports.updateMenuItem = async (req, res) => {
  const cook = await CookProfile.findOne({ user: req.user._id });
  const item = await MenuItem.findOneAndUpdate(
    { _id: req.params.id, cook: cook._id }, req.body, { new: true }
  );
  if (!item) return res.status(404).json({ success: false, message: 'Menu item not found.' });
  res.json({ success: true, item });
};

exports.deleteMenuItem = async (req, res) => {
  const cook = await CookProfile.findOne({ user: req.user._id });
  await MenuItem.findOneAndDelete({ _id: req.params.id, cook: cook._id });
  res.json({ success: true, message: 'Menu item deleted.' });
};

exports.getMyMenuItems = async (req, res) => {
  const cook  = await CookProfile.findOne({ user: req.user._id });
  const items = await MenuItem.find({ cook: cook._id });
  res.json({ success: true, items });
};
