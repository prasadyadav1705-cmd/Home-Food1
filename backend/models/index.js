const mongoose = require('mongoose');

// ─── ORDER ───────────────────────────────────────────────────
const orderItemSchema = new mongoose.Schema({
  menuItem:  { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
  name:      String,
  price:     Number,
  quantity:  { type: Number, default: 1 },
});

const orderSchema = new mongoose.Schema({
  customer:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  cook:         { type: mongoose.Schema.Types.ObjectId, ref: 'CookProfile', required: true },
  items:        [orderItemSchema],
  totalAmount:  { type: Number, required: true },
  deliveryFee:  { type: Number, default: 0 },
  status:       {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'pending',
  },
  paymentStatus:  { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  paymentMethod:  { type: String, default: 'online' },
  paymentId:      { type: String, default: '' },
  deliveryAddress: { type: String, required: true },
  deliverySlot:    { type: String, enum: ['breakfast', 'lunch', 'dinner'], default: 'lunch' },
  specialInstructions: { type: String, default: '' },
  cancelReason: { type: String, default: '' },
  isSubscriptionOrder: { type: Boolean, default: false },
  subscription: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription' },
}, { timestamps: true });

orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ cook: 1, status: 1 });

// ─── SUBSCRIPTION PLAN ───────────────────────────────────────
const subscriptionPlanSchema = new mongoose.Schema({
  cook:         { type: mongoose.Schema.Types.ObjectId, ref: 'CookProfile', required: true },
  name:         { type: String, required: true }, // "Weekly Lunch Plan"
  planType:     { type: String, enum: ['daily', 'weekly', 'monthly'], required: true },
  description:  { type: String, default: '' },
  price:        { type: Number, required: true },
  mealsPerDay:  { type: Number, default: 1 },
  mealSlots:    [{ type: String, enum: ['breakfast', 'lunch', 'dinner'] }],
  durationDays: { type: Number, required: true }, // 1, 7, 30
  menuItems:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' }],
  isActive:     { type: Boolean, default: true },
  maxSubscribers: { type: Number, default: 50 },
  currentSubscribers: { type: Number, default: 0 },
}, { timestamps: true });

// ─── SUBSCRIPTION ────────────────────────────────────────────
const subscriptionSchema = new mongoose.Schema({
  customer:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  cook:      { type: mongoose.Schema.Types.ObjectId, ref: 'CookProfile', required: true },
  plan:      { type: mongoose.Schema.Types.ObjectId, ref: 'SubscriptionPlan', required: true },
  status:    { type: String, enum: ['active', 'paused', 'cancelled', 'expired'], default: 'active' },
  startDate: { type: Date, required: true },
  endDate:   { type: Date, required: true },
  pausedDays:  { type: Number, default: 0 },
  pausedUntil: { type: Date },
  deliveryAddress: { type: String, required: true },
  totalPaid:  { type: Number, default: 0 },
  autoRenew:  { type: Boolean, default: false },
}, { timestamps: true });

subscriptionSchema.index({ customer: 1, status: 1 });
subscriptionSchema.index({ cook: 1, status: 1 });

// ─── REVIEW ──────────────────────────────────────────────────
const reviewSchema = new mongoose.Schema({
  customer:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  cook:      { type: mongoose.Schema.Types.ObjectId, ref: 'CookProfile', required: true },
  order:     { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  rating:    { type: Number, required: true, min: 1, max: 5 },
  title:     { type: String, default: '' },
  comment:   { type: String, required: true },
  images:    [{ type: String }],
  isVerifiedPurchase: { type: Boolean, default: false },
  cookReply: { type: String, default: '' },
}, { timestamps: true });

reviewSchema.index({ cook: 1, createdAt: -1 });

// ─── COMPLAINT ───────────────────────────────────────────────
const complaintSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  cook:      { type: mongoose.Schema.Types.ObjectId, ref: 'CookProfile' },
  order:     { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  subject:   { type: String, required: true },
  description: { type: String, required: true },
  status:    { type: String, enum: ['open', 'in_review', 'resolved', 'closed'], default: 'open' },
  priority:  { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  adminNote: { type: String, default: '' },
  aiSummary: { type: String, default: '' },
  resolvedAt: { type: Date },
}, { timestamps: true });

module.exports = {
  Order:            mongoose.model('Order',            orderSchema),
  SubscriptionPlan: mongoose.model('SubscriptionPlan', subscriptionPlanSchema),
  Subscription:     mongoose.model('Subscription',     subscriptionSchema),
  Review:           mongoose.model('Review',           reviewSchema),
  Complaint:        mongoose.model('Complaint',        complaintSchema),
};
