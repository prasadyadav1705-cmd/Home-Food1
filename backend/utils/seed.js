require('dotenv').config();
const mongoose    = require('mongoose');
const bcrypt      = require('bcryptjs');
const User        = require('../models/User');
const CookProfile = require('../models/CookProfile');
const MenuItem    = require('../models/MenuItem');
const { SubscriptionPlan, Review, Order } = require('../models/index');

const connectDB = require('../config/db');

const seed = async () => {
  await connectDB();
  console.log('🌱 Seeding database...');

  // Clear existing
  await Promise.all([
    User.deleteMany({}),
    CookProfile.deleteMany({}),
    MenuItem.deleteMany({}),
    SubscriptionPlan.deleteMany({}),
    Review.deleteMany({}),
    Order.deleteMany({}),
  ]);
  console.log('🗑️  Cleared existing data');

  // ── Users ──────────────────────────────────────────────────
  const hashedPwd = await bcrypt.hash('password123', 12);

  const admin = await User.create({
    name: 'Admin User', email: 'admin@homefeast.in',
    password: hashedPwd, role: 'admin', isActive: true, city: 'Bangalore',
  });

  const cookUsers = await User.insertMany([
    { name: 'Priya Sharma',   email: 'priya@homefeast.in',   password: hashedPwd, role: 'cook', phone: '9876543210', city: 'Bangalore' },
    { name: 'Anita Verma',    email: 'anita@homefeast.in',   password: hashedPwd, role: 'cook', phone: '9876543211', city: 'Mumbai' },
    { name: 'Meena Krishnan', email: 'meena@homefeast.in',   password: hashedPwd, role: 'cook', phone: '9876543212', city: 'Chennai' },
    { name: 'Rekha Gupta',    email: 'rekha@homefeast.in',   password: hashedPwd, role: 'cook', phone: '9876543213', city: 'Delhi' },
    { name: 'Sunita Patel',   email: 'sunita@homefeast.in',  password: hashedPwd, role: 'cook', phone: '9876543214', city: 'Ahmedabad' },
    { name: 'Kavitha Nair',   email: 'kavitha@homefeast.in', password: hashedPwd, role: 'cook', phone: '9876543215', city: 'Bangalore' },
  ]);

  const customers = await User.insertMany([
    { name: 'Rahul Sharma',  email: 'rahul@test.com',  password: hashedPwd, role: 'customer', phone: '9999900001', city: 'Bangalore' },
    { name: 'Sneha Patel',   email: 'sneha@test.com',  password: hashedPwd, role: 'customer', phone: '9999900002', city: 'Mumbai' },
    { name: 'Vikram Menon',  email: 'vikram@test.com', password: hashedPwd, role: 'customer', phone: '9999900003', city: 'Bangalore' },
    { name: 'Meera Iyer',    email: 'meera@test.com',  password: hashedPwd, role: 'customer', phone: '9999900004', city: 'Chennai' },
    { name: 'Arun Kumar',    email: 'arun@test.com',   password: hashedPwd, role: 'customer', phone: '9999900005', city: 'Delhi' },
  ]);

  console.log(`✅ Created ${cookUsers.length} cooks, ${customers.length} customers, 1 admin`);

  // ── Cook Profiles ──────────────────────────────────────────
  const cookProfileData = [
    {
      user: cookUsers[0]._id, kitchenName: "Priya's Kitchen",
      bio: 'Authentic South Indian home-cooking with 10+ years experience. FSSAI certified.',
      coverImage: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=85',
      cuisine: ['South Indian'], city: 'Bangalore', area: 'Koramangala',
      isVegOnly: true, status: 'approved', isAvailable: true, experience: 10,
      rating: 4.9, totalReviews: 342, totalOrders: 1850, totalEarnings: 138750,
      deliveryTimings: {
        breakfast: { from: '7:00', to: '8:00', available: true },
        lunch:     { from: '12:00', to: '13:00', available: true },
        dinner:    { from: '19:00', to: '20:00', available: true },
      },
    },
    {
      user: cookUsers[1]._id, kitchenName: "Anita Didi's Tiffin",
      bio: 'North Indian home cook from Delhi, now serving authentic flavours in Mumbai.',
      coverImage: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&q=85',
      cuisine: ['North Indian', 'Mughlai'], city: 'Mumbai', area: 'Bandra West',
      isVegOnly: false, status: 'approved', isAvailable: true, experience: 7,
      rating: 4.8, totalReviews: 218, totalOrders: 1200, totalEarnings: 108000,
      deliveryTimings: {
        lunch:  { from: '13:00', to: '14:00', available: true },
        dinner: { from: '20:00', to: '21:00', available: true },
      },
    },
    {
      user: cookUsers[2]._id, kitchenName: "Meena Amma's Kitchen",
      bio: 'Traditional Tamil cuisine — pongal, sambar, rasam made fresh every morning.',
      coverImage: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&q=85',
      cuisine: ['Tamil', 'South Indian'], city: 'Chennai', area: 'Anna Nagar',
      isVegOnly: true, status: 'approved', isAvailable: true, experience: 15,
      rating: 4.9, totalReviews: 456, totalOrders: 2200, totalEarnings: 143000,
      deliveryTimings: {
        breakfast: { from: '7:00', to: '8:00', available: true },
        lunch:     { from: '12:00', to: '13:00', available: true },
      },
    },
    {
      user: cookUsers[3]._id, kitchenName: "Rekha Ji's Ghar Ka Khana",
      bio: 'Punjabi home cooking at its finest — rajma chawal, chole, butter chicken.',
      coverImage: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&q=85',
      cuisine: ['Punjabi', 'North Indian'], city: 'Delhi', area: 'Lajpat Nagar',
      isVegOnly: false, status: 'approved', isAvailable: true, experience: 8,
      rating: 4.7, totalReviews: 189, totalOrders: 980, totalEarnings: 83300,
      deliveryTimings: {
        lunch:  { from: '12:00', to: '14:00', available: true },
        dinner: { from: '19:00', to: '21:00', available: true },
      },
    },
    {
      user: cookUsers[4]._id, kitchenName: "Sunita Ben's Tiffin",
      bio: 'Gujarati thali specialist — undhiyu, dal dhokli, khichdi made with love.',
      coverImage: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=85',
      cuisine: ['Gujarati'], city: 'Ahmedabad', area: 'CG Road',
      isVegOnly: true, status: 'approved', isAvailable: true, experience: 12,
      rating: 4.8, totalReviews: 290, totalOrders: 1600, totalEarnings: 112000,
      deliveryTimings: {
        breakfast: { from: '8:00', to: '9:00', available: true },
        lunch:     { from: '11:00', to: '12:00', available: true },
        dinner:    { from: '19:00', to: '20:00', available: true },
      },
    },
    {
      user: cookUsers[5]._id, kitchenName: "Kavitha's Home Food",
      bio: 'Kerala home cook — authentic fish curry, appam, puttu & Kerala meals.',
      coverImage: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=800&q=85',
      cuisine: ['Kerala', 'South Indian'], city: 'Bangalore', area: 'Whitefield',
      isVegOnly: false, status: 'approved', isAvailable: true, experience: 6,
      rating: 4.6, totalReviews: 165, totalOrders: 720, totalEarnings: 72000,
      deliveryTimings: {
        lunch:  { from: '12:30', to: '13:30', available: true },
        dinner: { from: '19:00', to: '20:00', available: true },
      },
    },
  ];

  const cookProfiles = await CookProfile.insertMany(cookProfileData);
  console.log(`✅ Created ${cookProfiles.length} cook profiles`);

  // ── Menu Items ─────────────────────────────────────────────
  const menuData = [
    // Priya's Kitchen
    { cook: cookProfiles[0]._id, name: 'Idli Sambar Set (6 pcs)', description: 'Soft steamed idlis served with tangy sambar and two chutneys. Made from fermented rice-urad batter.', image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=500', price: 60, category: 'breakfast', cuisine: 'South Indian', isVeg: true, calories: 320, protein: 10 },
    { cook: cookProfiles[0]._id, name: 'Rice + Dal + 2 Sabzi', description: 'Steamed rice with protein-rich dal and two seasonal vegetable preparations.', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500', price: 75, category: 'lunch', cuisine: 'South Indian', isVeg: true, calories: 480, protein: 18 },
    { cook: cookProfiles[0]._id, name: 'Chapati + Curry Set', description: 'Soft hand-rolled wheat chapatis with a rotating seasonal vegetable curry.', image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500', price: 70, category: 'dinner', cuisine: 'South Indian', isVeg: true, calories: 420, protein: 12 },
    { cook: cookProfiles[0]._id, name: 'Curd Rice + Papad', description: 'Tempered curd rice with curry leaves, mustard and ginger. Cool and soothing.', image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=500', price: 65, category: 'lunch', cuisine: 'South Indian', isVeg: true, calories: 350, protein: 9 },
    // Anita's Tiffin
    { cook: cookProfiles[1]._id, name: 'Dal Makhani + 3 Rotis', description: 'Slow-cooked black lentils simmered overnight with butter and cream. A North Indian classic.', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500', price: 90, category: 'dinner', cuisine: 'North Indian', isVeg: true, calories: 520, protein: 20 },
    { cook: cookProfiles[1]._id, name: 'Chicken Curry + Rice', description: 'Home-style chicken curry with tender pieces in aromatic onion-tomato gravy.', image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=500', price: 120, category: 'lunch', cuisine: 'North Indian', isVeg: false, calories: 580, protein: 35 },
    { cook: cookProfiles[1]._id, name: 'Paneer Butter Masala', description: 'Cottage cheese cubes in rich, creamy tomato-cashew gravy. Pairs with naan or rice.', image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500', price: 100, category: 'lunch', cuisine: 'North Indian', isVeg: true, calories: 490, protein: 22 },
    // Meena Amma
    { cook: cookProfiles[2]._id, name: 'Pongal + Sambar + Chutney', description: 'Creamy rice-lentil pongal tempered with ghee, pepper and cumin. Traditional breakfast.', image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=500', price: 55, category: 'breakfast', cuisine: 'Tamil', isVeg: true, calories: 380, protein: 12 },
    { cook: cookProfiles[2]._id, name: 'Sambar Rice Full Meal', description: 'Full Tamil meal with sambar rice, rasam, kootu and crispy papad.', image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=500', price: 65, category: 'lunch', cuisine: 'Tamil', isVeg: true, calories: 520, protein: 16 },
    // Rekha Ji
    { cook: cookProfiles[3]._id, name: 'Rajma Chawal', description: 'Red kidney beans slow-cooked in robust Punjabi masala. Best paired with steamed rice.', image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=500', price: 80, category: 'lunch', cuisine: 'Punjabi', isVeg: true, calories: 460, protein: 18 },
    { cook: cookProfiles[3]._id, name: 'Butter Chicken + Naan', description: 'Tender chicken in velvety tomato-cream sauce. Served with butter-brushed naan.', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500', price: 130, category: 'dinner', cuisine: 'Punjabi', isVeg: false, calories: 620, protein: 38 },
    { cook: cookProfiles[3]._id, name: 'Chole Bhature (2 pcs)', description: 'Spiced chickpea curry with fluffy deep-fried bhature. A Punjabi breakfast icon.', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500', price: 85, category: 'breakfast', cuisine: 'Punjabi', isVeg: true, calories: 540, protein: 16 },
    // Sunita Ben
    { cook: cookProfiles[4]._id, name: 'Gujarati Full Thali', description: 'Complete Gujarati thali with dal, sabzi, roti, rice, kadhi, papad and sweet.', image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=500', price: 95, category: 'lunch', cuisine: 'Gujarati', isVeg: true, calories: 680, protein: 22 },
    { cook: cookProfiles[4]._id, name: 'Khichdi + Kadhi', description: 'Comforting rice-lentil khichdi with tangy besan kadhi. Digestive and wholesome.', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500', price: 65, category: 'dinner', cuisine: 'Gujarati', isVeg: true, calories: 390, protein: 14 },
    // Kavitha
    { cook: cookProfiles[5]._id, name: 'Fish Curry + Rice', description: 'Fresh fish in Kerala coconut milk curry with raw mango. Served with steamed rice.', image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=500', price: 100, category: 'lunch', cuisine: 'Kerala', isVeg: false, calories: 540, protein: 30 },
    { cook: cookProfiles[5]._id, name: 'Kerala Meals (Full Plate)', description: 'Traditional Kerala sadya — rice, sambar, avial, thoran, pickle, papadum and payasam.', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500', price: 120, category: 'lunch', cuisine: 'Kerala', isVeg: false, calories: 720, protein: 25 },
  ];

  const menuItems = await MenuItem.insertMany(menuData);
  console.log(`✅ Created ${menuItems.length} menu items`);

  // ── Subscription Plans ─────────────────────────────────────
  const planData = cookProfiles.map((cook, i) => ([
    {
      cook: cook._id, name: `${cookProfileData[i].kitchenName} – Weekly Lunch`,
      planType: 'weekly', price: 490, mealsPerDay: 1,
      mealSlots: ['lunch'], durationDays: 7, isActive: true,
      description: '7 fresh homemade lunches delivered to your door.',
    },
    {
      cook: cook._id, name: `${cookProfileData[i].kitchenName} – Monthly Plan`,
      planType: 'monthly', price: 1799, mealsPerDay: 1,
      mealSlots: ['lunch', 'dinner'], durationDays: 30, isActive: true,
      description: '30 meals — best value for working professionals.',
    },
  ])).flat();

  await SubscriptionPlan.insertMany(planData);
  console.log(`✅ Created ${planData.length} subscription plans`);

  // ── Reviews ────────────────────────────────────────────────
  const reviewData = [
    { customer: customers[0]._id, cook: cookProfiles[0]._id, rating: 5, title: 'Feels like home!', comment: 'Priya Aunty\'s tiffin is unbelievably good. Dal, sabzi, roti combo for ₹75 — best deal in Bangalore!', isVerifiedPurchase: true },
    { customer: customers[1]._id, cook: cookProfiles[0]._id, rating: 5, title: 'Fresh and healthy', comment: 'Been subscribing for 3 months. Never missed a delivery. Highly recommend the monthly plan.', isVerifiedPurchase: true },
    { customer: customers[2]._id, cook: cookProfiles[1]._id, rating: 5, title: 'Authentic North Indian', comment: 'Best Dal Makhani I have had outside Delhi. Rich, creamy and perfectly spiced.', isVerifiedPurchase: true },
    { customer: customers[3]._id, cook: cookProfiles[2]._id, rating: 5, title: 'Tamil food at its finest', comment: 'Pongal and sambar rice remind me of my mother\'s cooking. Pure comfort food.', isVerifiedPurchase: true },
    { customer: customers[4]._id, cook: cookProfiles[3]._id, rating: 4, title: 'Great Punjabi flavours', comment: 'Rajma chawal was spot on. Chole bhature could have been crispier but overall excellent.', isVerifiedPurchase: true },
    { customer: customers[0]._id, cook: cookProfiles[4]._id, rating: 5, title: 'Gujarati thali is amazing', comment: 'Full thali with 8 items for ₹95 — incredible value. Loved the kadhi and khichdi especially.', isVerifiedPurchase: true },
    { customer: customers[1]._id, cook: cookProfiles[5]._id, rating: 4, title: 'Kerala taste in Bangalore', comment: 'Fish curry rice was fresh and flavourful. Authentic Kerala taste.', isVerifiedPurchase: true },
  ];

  await Review.insertMany(reviewData);
  console.log(`✅ Created ${reviewData.length} reviews`);

  console.log('\n🎉 Database seeded successfully!\n');
  console.log('📧 Login credentials:');
  console.log('   Admin:    admin@homefeast.in    / password123');
  console.log('   Cook:     priya@homefeast.in    / password123');
  console.log('   Customer: rahul@test.com         / password123\n');

  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
