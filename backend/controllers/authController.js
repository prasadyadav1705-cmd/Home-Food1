const User        = require('../models/User');
const CookProfile = require('../models/CookProfile');

// Helper: send token response
const sendToken = (user, statusCode, res) => {
  const token = user.getSignedJwtToken();
  res.status(statusCode).json({
    success: true,
    token,
    user: {
      _id:    user._id,
      name:   user.name,
      email:  user.email,
      role:   user.role,
      avatar: user.avatar,
      city:   user.city,
      phone:  user.phone,
    },
  });
};

// @desc   Register user
// @route  POST /api/auth/register
// @access Public
exports.register = async (req, res) => {
  const { name, email, password, phone, city, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
  }

  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ success: false, message: 'Email already registered.' });

  const allowedRoles = ['customer', 'cook'];
  const userRole = allowedRoles.includes(role) ? role : 'customer';

  const user = await User.create({ name, email, password, phone, city, role: userRole });
  sendToken(user, 201, res);
};

// @desc   Login
// @route  POST /api/auth/login
// @access Public
exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials.' });

  const isMatch = await user.matchPassword(password);
  if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials.' });

  if (!user.isActive) return res.status(403).json({ success: false, message: 'Account suspended. Contact support.' });

  sendToken(user, 200, res);
};

// @desc   Get current logged in user
// @route  GET /api/auth/me
// @access Private
exports.getMe = async (req, res) => {
  const user = await User.findById(req.user._id);
  let cookProfile = null;
  if (user.role === 'cook') {
    cookProfile = await CookProfile.findOne({ user: user._id });
  }
  res.json({ success: true, user, cookProfile });
};

// @desc   Update profile
// @route  PUT /api/auth/profile
// @access Private
exports.updateProfile = async (req, res) => {
  const { name, phone, city, address, avatar } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, phone, city, address, avatar },
    { new: true, runValidators: true }
  );
  res.json({ success: true, user });
};

// @desc   Change password
// @route  PUT /api/auth/change-password
// @access Private
exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) return res.status(401).json({ success: false, message: 'Current password incorrect.' });

  user.password = newPassword;
  await user.save();
  sendToken(user, 200, res);
};
