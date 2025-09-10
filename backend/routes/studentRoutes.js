// backend/routes/studentRoutes.js
const express = require('express');
const Student = require('../models/Student');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

// Admin: Get all students
router.get('/', protect, admin, async (req, res) => {
  try {
    const students = await Student.find({});
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin: Add a new student
router.post('/', protect, admin, async (req, res) => {
  const { name, email, course } = req.body;
  try {
    const newStudent = await Student.create({ name, email, course, userId: 'dummy_id' }); 
    res.status(201).json(newStudent);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Student: Get their own profile
router.get('/profile', protect, async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });
    if (!student) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Student: Update their own profile OR Admin: Update any student profile
router.put('/profile', protect, async (req, res) => {
  const { name, email, course, studentId } = req.body;
  try {
    console.log('=== PROFILE UPDATE ROUTE HIT ===');
    console.log('Profile update request:', { userId: req.user.id, role: req.user.role, body: req.body });
    
    let student;
    
    // If admin is updating a specific student's profile
    if (req.user.role === 'admin' && studentId) {
      student = await Student.findById(studentId);
      if (!student) {
        console.log('Student not found for studentId:', studentId);
        return res.status(404).json({ message: 'Student not found' });
      }
    } else {
      // Student updating their own profile or admin without specific studentId
      student = await Student.findOne({ userId: req.user.id });
      if (!student) {
        console.log('Student not found for userId:', req.user.id);
        return res.status(404).json({ message: 'Profile not found' });
      }
    }
    
    student.name = name || student.name;
    student.email = email || student.email;
    student.course = course || student.course;
    await student.save();
    console.log('Profile updated successfully:', student);
    res.json(student);
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Admin: Edit a student
router.put('/:id', protect, admin, async (req, res) => {
  const { name, email, course } = req.body;
  try {
    console.log('=== ADMIN EDIT ROUTE HIT ===');
    console.log('Admin edit request:', { params: req.params, body: req.body, user: req.user });
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    student.name = name || student.name;
    student.email = email || student.email;
    student.course = course || student.course;
    await student.save();
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin: Delete a student
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;