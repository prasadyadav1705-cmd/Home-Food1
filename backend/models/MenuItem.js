const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  cook:        { type: mongoose.Schema.Types.ObjectId, ref: 'CookProfile', required: true },
  name:        { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  image:       { type: String, default: '' },
  price:       { type: Number, required: true, min: 0 },
  category:    { type: String, enum: ['breakfast', 'lunch', 'dinner', 'snack', 'special'], default: 'lunch' },
  cuisine:     { type: String, default: '' },
  isVeg:       { type: Boolean, default: true },
  isAvailable: { type: Boolean, default: true },
  ingredients: [{ type: String }],
  allergens:   [{ type: String }],
  calories:    { type: Number, default: 0 },
  protein:     { type: Number, default: 0 },
  preparationTime: { type: Number, default: 20 }, // minutes
  servingSize: { type: String, default: '1 serving' },
  tags:        [{ type: String }],
}, { timestamps: true });

menuItemSchema.index({ cook: 1, isAvailable: 1 });
menuItemSchema.index({ isVeg: 1 });

module.exports = mongoose.model('MenuItem', menuItemSchema);
