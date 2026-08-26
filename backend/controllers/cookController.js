const CookProfile = require('../models/CookProfile');
const MenuItem    = require('../models/MenuItem');
const { Review }  = require('../models/index');

// @desc   Get all approved cooks (with filters)
// @route  GET /api/cooks
// @access Public
exports.getCooks = async (req, res) => {
  const { city, cuisine, isVeg, minRating, maxPrice, search, page = 1, limit = 12 } = req.query;

  const query = { status: 'approved', isAvailable: true };

  if (city)      query.city      = new RegExp(city, 'i');
  if (cuisine)   query.cuisine   = { $in: cuisine.split(',') };
  if (isVeg === 'true') query.isVegOnly = true;
  if (minRating) query.rating    = { $gte: parseFloat(minRating) };

  if (search) {
    query.$or = [
      { kitchenName: new RegExp(search, 'i') },
      { city:        new RegExp(search, 'i') },
      { area:        new RegExp(search, 'i') },
      { cuisine:     new RegExp(search, 'i') },
    ];
  }

  const skip  = (page - 1) * limit;
  const total = await CookProfile.countDocuments(query);
  const cooks = await CookProfile.find(query)
    .populate('user', 'name email avatar phone')
    .sort({ rating: -1, totalOrders: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.json({
    success: true,
    total,
    page: Number(page),
    pages: Math.ceil(total / limit),
    cooks,
  });
};

// @desc   Get single cook by ID
// @route  GET /api/cooks/:id
// @access Public
exports.getCookById = async (req, res) => {
  const cook = await CookProfile.findById(req.params.id)
    .populate('user', 'name email avatar phone');

  if (!cook) return res.status(404).json({ success: false, message: 'Cook not found.' });

  const menuItems = await MenuItem.find({ cook: cook._id, isAvailable: true });
  const reviews   = await Review.find({ cook: cook._id })
    .populate('customer', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(10);

  res.json({ success: true, cook, menuItems, reviews });
};

// @desc   Register cook profile
// @route  POST /api/cooks/register
// @access Private (role: cook)
exports.registerCook = async (req, res) => {
  const exists = await CookProfile.findOne({ user: req.user._id });
  if (exists) return res.status(400).json({ success: false, message: 'Cook profile already exists.' });

  const cookData = { ...req.body, user: req.user._id };
  const cook = await CookProfile.create(cookData);

  res.status(201).json({
    success: true,
    message: 'Cook application submitted! Admin will review within 24–48 hours.',
    cook,
  });
};

// @desc   Update cook profile
// @route  PUT /api/cooks/profile
// @access Private (cook)
exports.updateCookProfile = async (req, res) => {
  const cook = await CookProfile.findOneAndUpdate(
    { user: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!cook) return res.status(404).json({ success: false, message: 'Cook profile not found.' });
  res.json({ success: true, cook });
};

// @desc   Get my cook profile
// @route  GET /api/cooks/my-profile
// @access Private (cook)
exports.getMyCookProfile = async (req, res) => {
  const cook = await CookProfile.findOne({ user: req.user._id }).populate('user', 'name email avatar phone');
  if (!cook) return res.status(404).json({ success: false, message: 'Cook profile not found.' });
  res.json({ success: true, cook });
};

// @desc   Toggle availability
// @route  PUT /api/cooks/availability
// @access Private (cook)
exports.toggleAvailability = async (req, res) => {
  const cook = await CookProfile.findOne({ user: req.user._id });
  if (!cook) return res.status(404).json({ success: false, message: 'Cook profile not found.' });
  cook.isAvailable = !cook.isAvailable;
  await cook.save();
  res.json({ success: true, isAvailable: cook.isAvailable });
};

// @desc   Get cook dashboard stats
// @route  GET /api/cooks/dashboard
// @access Private (cook)
exports.getDashboardStats = async (req, res) => {
  const { Order, Subscription } = require('../models/index');
  const cook = await CookProfile.findOne({ user: req.user._id });
  if (!cook) return res.status(404).json({ success: false, message: 'Cook profile not found.' });

  const now      = new Date();
  const monthAgo = new Date(now.setMonth(now.getMonth() - 1));

  const [monthlyOrders, activeSubscriptions, totalReviews, recentOrders] = await Promise.all([
    Order.countDocuments({ cook: cook._id, createdAt: { $gte: monthAgo } }),
    Subscription.countDocuments({ cook: cook._id, status: 'active' }),
    Review.countDocuments({ cook: cook._id }),
    Order.find({ cook: cook._id }).sort({ createdAt: -1 }).limit(5)
      .populate('customer', 'name avatar'),
  ]);

  // Weekly earnings (last 7 days)
  const weeklyEarnings = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const start = new Date(d.setHours(0, 0, 0, 0));
    const end   = new Date(d.setHours(23, 59, 59, 999));
    const dayOrders = await Order.find({
      cook: cook._id, status: 'delivered',
      createdAt: { $gte: start, $lte: end },
    });
    weeklyEarnings.push({
      day:      ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][start.getDay()],
      earnings: dayOrders.reduce((s, o) => s + o.totalAmount, 0),
    });
  }

  res.json({
    success: true,
    stats: {
      totalEarnings:     cook.totalEarnings,
      monthlyOrders,
      activeSubscribers: activeSubscriptions,
      totalReviews,
      rating:            cook.rating,
    },
    weeklyEarnings,
    recentOrders,
  });
};
