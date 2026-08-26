const express  = require('express');
const router   = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getCooks, getCookById, registerCook, updateCookProfile,
  getMyCookProfile, toggleAvailability, getDashboardStats,
} = require('../controllers/cookController');

router.get('/',              getCooks);
router.get('/my-profile',    protect, authorize('cook'), getMyCookProfile);
router.get('/dashboard',     protect, authorize('cook'), getDashboardStats);
router.get('/:id',           getCookById);
router.post('/register',     protect, authorize('cook'), registerCook);
router.put('/profile',       protect, authorize('cook'), updateCookProfile);
router.put('/availability',  protect, authorize('cook'), toggleAvailability);

module.exports = router;
