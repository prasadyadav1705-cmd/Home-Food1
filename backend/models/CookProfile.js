const mongoose = require('mongoose');

const cookProfileSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  kitchenName: { type: String, required: true, trim: true },
  bio:         { type: String, default: '' },
  coverImage:  { type: String, default: '' },
  cuisine:     [{ type: String }],
  city:        { type: String, required: true },
  area:        { type: String, required: true },
  address:     { type: String, default: '' },
  coordinates: {
    lat: { type: Number },
    lng: { type: Number },
  },
  deliveryTimings: {
    breakfast: { from: String, to: String, available: { type: Boolean, default: false } },
    lunch:     { from: String, to: String, available: { type: Boolean, default: true  } },
    dinner:    { from: String, to: String, available: { type: Boolean, default: true  } },
  },
  serviceRadius: { type: Number, default: 5 }, // km
  isVegOnly:     { type: Boolean, default: false },
  status:        { type: String, enum: ['pending', 'approved', 'rejected', 'suspended'], default: 'pending' },
  isAvailable:   { type: Boolean, default: true },
  fssaiNumber:   { type: String, default: '' },
  experience:    { type: Number, default: 1 }, // years
  rating:        { type: Number, default: 0, min: 0, max: 5 },
  totalReviews:  { type: Number, default: 0 },
  totalOrders:   { type: Number, default: 0 },
  totalEarnings: { type: Number, default: 0 },
  bankDetails: {
    accountName:   { type: String, default: '' },
    accountNumber: { type: String, default: '' },
    ifscCode:      { type: String, default: '' },
    upiId:         { type: String, default: '' },
  },
}, { timestamps: true });

cookProfileSchema.index({ city: 1, area: 1, status: 1 });
cookProfileSchema.index({ rating: -1 });

module.exports = mongoose.model('CookProfile', cookProfileSchema);
