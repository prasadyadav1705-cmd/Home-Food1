// ─── subscriptionController.js ───────────────────────────────
const { Subscription, SubscriptionPlan } = require('../models/index');
const CookProfile = require('../models/CookProfile');

exports.createPlan = async (req, res) => {
  const cook = await CookProfile.findOne({ user: req.user._id });
  if (!cook) return res.status(404).json({ success: false, message: 'Cook not found.' });
  const plan = await SubscriptionPlan.create({ ...req.body, cook: cook._id });
  res.status(201).json({ success: true, plan });
};

exports.getPlans = async (req, res) => {
  const plans = await SubscriptionPlan.find({ cook: req.params.cookId, isActive: true });
  res.json({ success: true, plans });
};

exports.subscribe = async (req, res) => {
  const { planId, deliveryAddress, startDate } = req.body;
  const plan = await SubscriptionPlan.findById(planId);
  if (!plan) return res.status(404).json({ success: false, message: 'Plan not found.' });

  const start = new Date(startDate || Date.now());
  const end   = new Date(start);
  end.setDate(end.getDate() + plan.durationDays);

  const sub = await Subscription.create({
    customer: req.user._id,
    cook:     plan.cook,
    plan:     planId,
    startDate: start,
    endDate:   end,
    deliveryAddress,
    totalPaid: plan.price,
  });

  await SubscriptionPlan.findByIdAndUpdate(planId, { $inc: { currentSubscribers: 1 } });

  res.status(201).json({ success: true, subscription: sub });
};

exports.getMySubscriptions = async (req, res) => {
  const subs = await Subscription.find({ customer: req.user._id })
    .populate('cook', 'kitchenName coverImage area city')
    .populate('plan', 'name planType price mealsPerDay')
    .sort({ createdAt: -1 });
  res.json({ success: true, subscriptions: subs });
};

exports.pauseSubscription = async (req, res) => {
  const { days } = req.body;
  const sub = await Subscription.findOneAndUpdate(
    { _id: req.params.id, customer: req.user._id },
    { status: 'paused', pausedUntil: new Date(Date.now() + days * 86400000), $inc: { pausedDays: days } },
    { new: true }
  );
  if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found.' });
  res.json({ success: true, subscription: sub });
};

exports.cancelSubscription = async (req, res) => {
  const sub = await Subscription.findOneAndUpdate(
    { _id: req.params.id, customer: req.user._id },
    { status: 'cancelled' }, { new: true }
  );
  if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found.' });
  res.json({ success: true, message: 'Subscription cancelled.' });
};

// ─── reviewController.js ─────────────────────────────────────
const { Review } = require('../models/index');

exports.addReview = async (req, res) => {
  const { cookId, rating, comment, title, orderId } = req.body;
  const existing = await Review.findOne({ customer: req.user._id, cook: cookId });
  if (existing) return res.status(400).json({ success: false, message: 'You already reviewed this cook.' });

  const review = await Review.create({
    customer: req.user._id, cook: cookId, rating, comment, title, order: orderId,
  });

  // Recalculate cook rating
  const allReviews = await Review.find({ cook: cookId });
  const avgRating  = allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length;
  await CookProfile.findByIdAndUpdate(cookId, { rating: avgRating.toFixed(1), totalReviews: allReviews.length });

  const populated = await Review.findById(review._id).populate('customer', 'name avatar');
  res.status(201).json({ success: true, review: populated });
};

exports.getReviewsByCook = async (req, res) => {
  const reviews = await Review.find({ cook: req.params.cookId })
    .populate('customer', 'name avatar')
    .sort({ createdAt: -1 });
  res.json({ success: true, reviews });
};

exports.cookReply = async (req, res) => {
  const cook   = await CookProfile.findOne({ user: req.user._id });
  const review = await Review.findOneAndUpdate(
    { _id: req.params.id, cook: cook._id },
    { cookReply: req.body.reply }, { new: true }
  );
  if (!review) return res.status(404).json({ success: false, message: 'Review not found.' });
  res.json({ success: true, review });
};

// ─── adminController.js ──────────────────────────────────────
const User = require('../models/User');
const { Order, Subscription, Complaint } = require('../models/index');

exports.getDashboard = async (req, res) => {
  const [
    totalUsers, totalCooks, pendingCooks, totalOrders,
    activeSubscriptions, openComplaints,
    recentUsers, recentOrders
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    CookProfile.countDocuments({ status: 'approved' }),
    CookProfile.countDocuments({ status: 'pending' }),
    Order.countDocuments(),
    Subscription.countDocuments({ status: 'active' }),
    Complaint.countDocuments({ status: 'open' }),
    User.find({ role: 'customer' }).sort({ createdAt: -1 }).limit(5),
    Order.find().sort({ createdAt: -1 }).limit(5)
      .populate('customer', 'name').populate('cook', 'kitchenName'),
  ]);

  // Revenue last 7 days
  const weekRevenue = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const start = new Date(d.setHours(0,0,0,0));
    const end   = new Date(d.setHours(23,59,59,999));
    const orders = await Order.find({ status: 'delivered', createdAt: { $gte: start, $lte: end } });
    weekRevenue.push({
      day: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][start.getDay()],
      revenue: orders.reduce((s,o) => s + o.totalAmount, 0),
    });
  }

  res.json({
    success: true,
    stats: { totalUsers, totalCooks, pendingCooks, totalOrders, activeSubscriptions, openComplaints },
    weekRevenue,
    recentUsers,
    recentOrders,
  });
};

exports.getPendingCooks = async (req, res) => {
  const cooks = await CookProfile.find({ status: 'pending' })
    .populate('user', 'name email phone createdAt')
    .sort({ createdAt: 1 });
  res.json({ success: true, cooks });
};

exports.approveCook = async (req, res) => {
  const cook = await CookProfile.findByIdAndUpdate(
    req.params.id, { status: 'approved' }, { new: true }
  ).populate('user', 'name email');
  if (!cook) return res.status(404).json({ success: false, message: 'Cook not found.' });
  res.json({ success: true, message: `${cook.kitchenName} approved!`, cook });
};

exports.rejectCook = async (req, res) => {
  const cook = await CookProfile.findByIdAndUpdate(
    req.params.id, { status: 'rejected' }, { new: true }
  );
  if (!cook) return res.status(404).json({ success: false, message: 'Cook not found.' });
  res.json({ success: true, message: 'Cook application rejected.' });
};

exports.getAllUsers = async (req, res) => {
  const { role, page = 1, limit = 20 } = req.query;
  const q = role ? { role } : {};
  const total = await User.countDocuments(q);
  const users = await User.find(q).sort({ createdAt: -1 }).skip((page-1)*limit).limit(Number(limit));
  res.json({ success: true, total, users });
};

exports.toggleUserStatus = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
  user.isActive = !user.isActive;
  await user.save();
  res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'suspended'}.`, isActive: user.isActive });
};

exports.getComplaints = async (req, res) => {
  const complaints = await Complaint.find()
    .populate('user', 'name email')
    .populate('cook', 'kitchenName')
    .sort({ createdAt: -1 });
  res.json({ success: true, complaints });
};

exports.resolveComplaint = async (req, res) => {
  const { adminNote } = req.body;
  const complaint = await Complaint.findByIdAndUpdate(
    req.params.id,
    { status: 'resolved', adminNote, resolvedAt: new Date() },
    { new: true }
  );
  if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found.' });
  res.json({ success: true, complaint });
};
