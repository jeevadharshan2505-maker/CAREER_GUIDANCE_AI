import jwt from 'jsonwebtoken';
import { User } from '../config/db.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret_compass', {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  const { name, email, password, age, state, district, phone } = req.body;

  if (!name || !email || !password || !age || !state || !district || !phone) {
    return res.status(400).json({ message: 'Please add all required fields' });
  }

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      phone,
      password,
      age: Number(age),
      state,
      district,
      whatsappPreferences: {
        enabled: false,
        categories: []
      }
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        age: user.age,
        state: user.state,
        district: user.district,
        phone: user.phone,
        whatsappPreferences: user.whatsappPreferences,
        plan: user.plan,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (err) {
    console.error('Register controller error:', err);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password' });
  }

  try {
    const user = await User.findOne({ email });

    if (user && (await user.comparePassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        age: user.age,
        state: user.state,
        district: user.district,
        phone: user.phone,
        whatsappPreferences: user.whatsappPreferences,
        plan: user.plan,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (err) {
    console.error('Login controller error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      age: user.age,
      state: user.state,
      district: user.district,
      phone: user.phone,
      whatsappPreferences: user.whatsappPreferences,
      plan: user.plan
    });
  } catch (err) {
    console.error('GetMe controller error:', err);
    res.status(500).json({ message: 'Server error fetching user profile' });
  }
};

// @desc    Update user plan (simulate premium upgrading)
// @route   POST /api/auth/upgrade
// @access  Private
export const upgradeUserPlan = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.user._id, { plan: 'premium' });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'Successfully upgraded to Premium!', plan: 'premium' });
  } catch (err) {
    console.error('Upgrade plan error:', err);
    res.status(500).json({ message: 'Server error during upgrade' });
  }
};

// @desc    Update WhatsApp Preferences
// @route   PUT /api/auth/preferences
// @access  Private
export const updateWhatsAppPreferences = async (req, res) => {
  try {
    const { enabled, categories } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, {
      whatsappPreferences: { enabled, categories }
    });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({ message: 'Preferences updated successfully', whatsappPreferences: { enabled, categories } });
  } catch (err) {
    console.error('Update preferences error:', err);
    res.status(500).json({ message: 'Server error during preferences update' });
  }
};
