// backend/routes/authRoutes.js
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Student = require('../models/Student');

const router = express.Router();

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '1h' });
};

router.post('/signup', async (req, res) => {
  const { email, password, name, course, role = 'student' } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) {  // <-- The error might be somewhere around this line
      return res.status(400).json({ message: 'User already exists' });
    }
    const user = await User.create({ email, password, role });
    if (user.role === 'student') {
      await Student.create({ userId: user._id, name, email, course });
    }
    const token = generateToken(user._id, user.role);
    res.status(201).json({ token, role: user.role });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    const token = generateToken(user._id, user.role);
    res.json({ token, role: user.role });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;