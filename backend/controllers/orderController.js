const { Order }  = require('../models/index');
const CookProfile = require('../models/CookProfile');

// @desc   Place a new order
// @route  POST /api/orders
// @access Private (customer)
exports.placeOrder = async (req, res) => {
  const { cookId, items, deliveryAddress, deliverySlot, specialInstructions } = req.body;
  if (!items || !items.length) return res.status(400).json({ success: false, message: 'No items in order.' });

  const cook = await CookProfile.findById(cookId);
  if (!cook || cook.status !== 'approved') {
    return res.status(404).json({ success: false, message: 'Cook not found or unavailable.' });
  }

  const totalAmount = items.reduce((s, i) => s + i.price * i.quantity, 0);

  const order = await Order.create({
    customer: req.user._id,
    cook:     cookId,
    items,
    totalAmount,
    deliveryAddress,
    deliverySlot: deliverySlot || 'lunch',
    specialInstructions,
    paymentStatus: 'paid', // Assume payment gateway handled externally
  });

  // Update cook stats
  await CookProfile.findByIdAndUpdate(cookId, {
    $inc: { totalOrders: 1, totalEarnings: totalAmount },
  });

  const populated = await Order.findById(order._id)
    .populate('cook', 'kitchenName area city')
    .populate('customer', 'name email');

  res.status(201).json({ success: true, order: populated });
};

// @desc   Get customer orders
// @route  GET /api/orders/my
// @access Private (customer)
exports.getMyOrders = async (req, res) => {
  const orders = await Order.find({ customer: req.user._id })
    .populate('cook', 'kitchenName area coverImage')
    .sort({ createdAt: -1 });
  res.json({ success: true, orders });
};

// @desc   Get cook orders
// @route  GET /api/orders/cook
// @access Private (cook)
exports.getCookOrders = async (req, res) => {
  const cook = await CookProfile.findOne({ user: req.user._id });
  const { status, date } = req.query;
  const q = { cook: cook._id };
  if (status) q.status = status;
  if (date) {
    const d = new Date(date);
    q.createdAt = { $gte: new Date(d.setHours(0,0,0,0)), $lte: new Date(d.setHours(23,59,59,999)) };
  }
  const orders = await Order.find(q)
    .populate('customer', 'name phone avatar')
    .sort({ createdAt: -1 });
  res.json({ success: true, orders });
};

// @desc   Update order status (cook)
// @route  PUT /api/orders/:id/status
// @access Private (cook)
exports.updateOrderStatus = async (req, res) => {
  const { status } = req.body;
  const cook  = await CookProfile.findOne({ user: req.user._id });
  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, cook: cook._id },
    { status },
    { new: true }
  );
  if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
  res.json({ success: true, order });
};

// @desc   Cancel order
// @route  PUT /api/orders/:id/cancel
// @access Private (customer/cook)
exports.cancelOrder = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

  if (['delivered','cancelled'].includes(order.status)) {
    return res.status(400).json({ success: false, message: 'Cannot cancel this order.' });
  }

  order.status = 'cancelled';
  order.cancelReason = req.body.reason || 'Cancelled by user';
  await order.save();
  res.json({ success: true, order });
};

// @desc   Get all orders (admin)
// @route  GET /api/orders/admin
// @access Private (admin)
exports.getAllOrders = async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const q = status ? { status } : {};
  const total  = await Order.countDocuments(q);
  const orders = await Order.find(q)
    .populate('customer', 'name email')
    .populate('cook', 'kitchenName city')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit).limit(Number(limit));
  res.json({ success: true, total, orders });
};
