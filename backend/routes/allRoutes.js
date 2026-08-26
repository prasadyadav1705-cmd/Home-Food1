// ─── routes/menuRoutes.js ───────────────────────────────────
const express = require('express');
const r1 = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getMenuByCook, addMenuItem, updateMenuItem, deleteMenuItem, getMyMenuItems,
} = require('../controllers/menuController');

r1.get('/cook/:cookId',  getMenuByCook);
r1.get('/my',            protect, authorize('cook'), getMyMenuItems);
r1.post('/',             protect, authorize('cook'), addMenuItem);
r1.put('/:id',           protect, authorize('cook'), updateMenuItem);
r1.delete('/:id',        protect, authorize('cook'), deleteMenuItem);

// ─── routes/orderRoutes.js ──────────────────────────────────
const express2 = require('express');
const r2 = express2.Router();
const {
  placeOrder, getMyOrders, getCookOrders, updateOrderStatus, cancelOrder, getAllOrders,
} = require('../controllers/orderController');

r2.post('/',              protect, authorize('customer'), placeOrder);
r2.get('/my',             protect, authorize('customer'), getMyOrders);
r2.get('/cook',           protect, authorize('cook'),     getCookOrders);
r2.get('/admin',          protect, authorize('admin'),    getAllOrders);
r2.put('/:id/status',     protect, authorize('cook'),     updateOrderStatus);
r2.put('/:id/cancel',     protect,                        cancelOrder);

// ─── routes/subscriptionRoutes.js ───────────────────────────
const express3 = require('express');
const r3 = express3.Router();
const {
  createPlan, getPlans, subscribe, getMySubscriptions, pauseSubscription, cancelSubscription,
} = require('../controllers/extraControllers');

r3.post('/plans',          protect, authorize('cook'),     createPlan);
r3.get('/plans/:cookId',   getPlans);
r3.post('/',               protect, authorize('customer'), subscribe);
r3.get('/my',              protect, authorize('customer'), getMySubscriptions);
r3.put('/:id/pause',       protect, authorize('customer'), pauseSubscription);
r3.put('/:id/cancel',      protect, authorize('customer'), cancelSubscription);

// ─── routes/reviewRoutes.js ──────────────────────────────────
const express4 = require('express');
const r4 = express4.Router();
const { addReview, getReviewsByCook, cookReply } = require('../controllers/extraControllers');

r4.post('/',                 protect, authorize('customer'), addReview);
r4.get('/cook/:cookId',      getReviewsByCook);
r4.put('/:id/reply',         protect, authorize('cook'),     cookReply);

// ─── routes/aiRoutes.js ──────────────────────────────────────
const express5 = require('express');
const r5 = express5.Router();
const { protect: p5 } = require('../middleware/auth');
const {
  recommendMeals, smartSearch, generateDescription, summarizeComplaint,
} = require('../controllers/aiController');

r5.post('/recommend-meals',      p5, recommendMeals);
r5.post('/smart-search',         smartSearch);
r5.post('/generate-description', p5, generateDescription);
r5.post('/summarize-complaint',  p5, summarizeComplaint);

// ─── routes/adminRoutes.js ───────────────────────────────────
const express6 = require('express');
const r6 = express6.Router();
const { protect: p6, authorize: a6 } = require('../middleware/auth');
const {
  getDashboard, getPendingCooks, approveCook, rejectCook,
  getAllUsers, toggleUserStatus, getComplaints, resolveComplaint,
} = require('../controllers/extraControllers');

r6.get('/dashboard',         p6, a6('admin'), getDashboard);
r6.get('/cooks/pending',     p6, a6('admin'), getPendingCooks);
r6.put('/cooks/:id/approve', p6, a6('admin'), approveCook);
r6.put('/cooks/:id/reject',  p6, a6('admin'), rejectCook);
r6.get('/users',             p6, a6('admin'), getAllUsers);
r6.put('/users/:id/toggle',  p6, a6('admin'), toggleUserStatus);
r6.get('/complaints',        p6, a6('admin'), getComplaints);
r6.put('/complaints/:id/resolve', p6, a6('admin'), resolveComplaint);

// ─── routes/uploadRoutes.js ──────────────────────────────────
const express7 = require('express');
const r7 = express7.Router();
const multer = require('multer');
const { protect: p7 } = require('../middleware/auth');
const cloudinary = require('../config/cloudinary');

const storage = multer.memoryStorage();
const upload  = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

r7.post('/image', p7, upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded.' });
  const b64    = Buffer.from(req.file.buffer).toString('base64');
  const dataURI = `data:${req.file.mimetype};base64,${b64}`;
  const result = await cloudinary.uploader.upload(dataURI, { folder: 'homefeast', resource_type: 'image' });
  res.json({ success: true, url: result.secure_url, publicId: result.public_id });
});

module.exports = { r1, r2, r3, r4, r5, r6, r7 };
