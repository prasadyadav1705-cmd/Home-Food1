/**
 * AI Controller — All AI calls happen here on the backend.
 * API keys are NEVER exposed to the frontend.
 * Uses OpenAI by default; swap provider as needed.
 */

const callAI = async (messages, maxTokens = 500) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    // Fallback to rule-based responses when no API key is set
    return null;
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages,
      max_tokens: maxTokens,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'AI API error');
  }

  const data = await response.json();
  return data.choices[0].message.content;
};

// Rule-based fallback responses
const getFallbackRecommendation = (userMessage) => {
  const msg = userMessage.toLowerCase();
  if (msg.includes('veg') || msg.includes('vegetarian')) {
    return 'Here are top vegetarian options near you:\n\n1. **Priya\'s Kitchen** — Dal Khichdi ₹75 | ⭐4.9\n2. **Meena Amma\'s Kitchen** — Sambar Rice ₹65 | ⭐4.9\n3. **Sunita Ben\'s Tiffin** — Gujarati Thali ₹95 | ⭐4.8\n\nAll cooked fresh daily with no preservatives!';
  }
  if (msg.includes('south indian') || msg.includes('idli') || msg.includes('dosa')) {
    return 'Top South Indian tiffin providers:\n\n1. **Meena Amma\'s Kitchen** — Chennai style | ₹45/meal | ⭐4.9\n2. **Priya\'s Kitchen** — Bangalore style | ₹60/meal | ⭐4.9\n3. **Kavitha\'s Home Food** — Kerala style | ₹65/meal | ⭐4.6';
  }
  if (msg.includes('monthly') || msg.includes('subscription')) {
    return 'Monthly Plan — **₹1,799/month**\n✅ 30 meals included\n✅ Breakfast + Lunch + Dinner\n✅ Save ₹701 vs daily ordering\n✅ Pause up to 7 days\n\nBest value for working professionals!';
  }
  if (msg.includes('protein') || msg.includes('gym') || msg.includes('fitness')) {
    return 'High protein homemade options:\n\n🍗 Chicken Curry + Rice — 35g protein | ₹120\n🐟 Fish Curry Rice — 30g protein | ₹100\n🧀 Paneer Butter Masala — 22g protein | ₹100\n🫘 Rajma Chawal — 18g protein | ₹80';
  }
  return 'I found several great home cooks near you! Browse our verified providers and filter by cuisine, price, and diet preference. Would you like me to narrow down by veg/non-veg, cuisine type, or price range?';
};

// @desc   AI meal recommendations
// @route  POST /api/ai/recommend-meals
// @access Private
exports.recommendMeals = async (req, res) => {
  const { message, cookMenuData } = req.body;
  if (!message) return res.status(400).json({ success: false, message: 'Message is required.' });

  let recommendation;

  const aiMessages = [
    {
      role: 'system',
      content: `You are HomeFeast AI, a friendly food assistant for an Indian homemade tiffin platform. 
      Help users find the best homemade meals and tiffin services.
      Available menu data: ${cookMenuData ? JSON.stringify(cookMenuData).slice(0, 2000) : 'General recommendations'}
      Keep responses concise, helpful, and food-focused. Use Indian food terminology. Mention prices in ₹.`,
    },
    { role: 'user', content: message },
  ];

  try {
    const aiResponse = await callAI(aiMessages, 400);
    recommendation = aiResponse || getFallbackRecommendation(message);
  } catch (err) {
    console.warn('AI API unavailable, using fallback:', err.message);
    recommendation = getFallbackRecommendation(message);
  }

  res.json({ success: true, recommendation });
};

// @desc   AI smart search
// @route  POST /api/ai/smart-search
// @access Public
exports.smartSearch = async (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ success: false, message: 'Search query is required.' });

  const CookProfile = require('../models/CookProfile');
  const MenuItem    = require('../models/MenuItem');

  // Extract search intent
  const isVeg     = /\bveg\b|vegetarian|paneer|dal/i.test(query);
  const isNonVeg  = /non.?veg|chicken|fish|mutton|egg/i.test(query);
  const cuisines  = [];
  if (/south indian|idli|dosa|sambar|kerala|tamil/i.test(query)) cuisines.push('South Indian', 'Tamil', 'Kerala');
  if (/north indian|punjabi|roti|rajma|butter/i.test(query))     cuisines.push('North Indian', 'Punjabi');
  if (/gujarati|dhokla|thepla/i.test(query))                     cuisines.push('Gujarati');
  if (/bengali/i.test(query))                                    cuisines.push('Bengali');

  const cookQuery = { status: 'approved', isAvailable: true };
  if (isVeg)           cookQuery.isVegOnly = true;
  if (cuisines.length) cookQuery.cuisine   = { $in: cuisines };

  const textSearch = query.replace(/veg|non-veg|south indian|north indian|cheap|affordable|under \d+/gi, '').trim();
  if (textSearch) {
    cookQuery.$or = [
      { kitchenName: new RegExp(textSearch, 'i') },
      { area:        new RegExp(textSearch, 'i') },
      { city:        new RegExp(textSearch, 'i') },
    ];
  }

  const [cooks, menuItems] = await Promise.all([
    CookProfile.find(cookQuery).populate('user', 'name avatar').limit(6),
    MenuItem.find({ name: new RegExp(query.split(' ')[0], 'i'), isAvailable: true })
      .populate('cook', 'kitchenName area city rating').limit(6),
  ]);

  res.json({ success: true, cooks, menuItems, query });
};

// @desc   Generate menu description (for cooks)
// @route  POST /api/ai/generate-description
// @access Private (cook)
exports.generateDescription = async (req, res) => {
  const { dishName, ingredients, cuisine, isVeg } = req.body;
  if (!dishName) return res.status(400).json({ success: false, message: 'Dish name is required.' });

  const prompt = `Write a professional, appetizing menu description for a homemade Indian dish called "${dishName}".
  Details: ${ingredients ? 'Ingredients: ' + ingredients.join(', ') : ''} | Cuisine: ${cuisine || 'Indian'} | ${isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
  
  Write 2-3 sentences that are warm, descriptive, and make the dish sound delicious. 
  Mention the cooking style, key flavours, and what makes it special as a homemade dish.
  Keep it under 60 words. No adjectives like "delicious" or "yummy" — show, don't tell.`;

  let description;
  try {
    const aiResponse = await callAI([
      { role: 'system', content: 'You write professional, appetizing menu descriptions for Indian homemade food.' },
      { role: 'user', content: prompt },
    ], 200);
    description = aiResponse || `A lovingly prepared ${dishName} — made fresh daily using time-honoured family recipes. Rich in authentic flavours, this homemade dish brings the warmth and comfort of a traditional Indian kitchen straight to your table.`;
  } catch {
    description = `A lovingly prepared ${dishName} — made fresh daily using time-honoured family recipes. Rich in authentic flavours, this homemade dish brings the warmth and comfort of a traditional Indian kitchen straight to your table.`;
  }

  res.json({ success: true, description });
};

// @desc   Summarize complaint (for admin)
// @route  POST /api/ai/summarize-complaint
// @access Private (admin)
exports.summarizeComplaint = async (req, res) => {
  const { complaintText, subject } = req.body;
  if (!complaintText) return res.status(400).json({ success: false, message: 'Complaint text is required.' });

  const prompt = `Summarize this customer complaint in 2-3 bullet points for admin review. 
  Subject: ${subject || 'General complaint'}
  Complaint: ${complaintText}
  
  Format as:
  • Issue: [main problem]
  • Impact: [effect on customer]  
  • Suggested Action: [recommended resolution]`;

  let summary;
  try {
    const aiResponse = await callAI([
      { role: 'system', content: 'You are an admin assistant that summarizes customer complaints concisely.' },
      { role: 'user', content: prompt },
    ], 200);
    summary = aiResponse || `• Issue: Customer reported a problem with their order.\n• Impact: Negative experience with the service.\n• Suggested Action: Review the order details and reach out to the customer within 24 hours.`;
  } catch {
    summary = `• Issue: Customer reported: "${complaintText.slice(0, 100)}..."\n• Impact: Requires admin review.\n• Suggested Action: Contact customer and investigate with cook.`;
  }

  // Save summary to complaint if ID provided
  if (req.body.complaintId) {
    const { Complaint } = require('../models/index');
    await Complaint.findByIdAndUpdate(req.body.complaintId, { aiSummary: summary });
  }

  res.json({ success: true, summary });
};
