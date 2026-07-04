import express from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import { validateRegister, validateLogin } from '../middleware/validator.js';
import {
  registerUser,
  loginUser,
  logoutUser,
  getMe,
  updateProfile,
  updatePassword,
  getUsers,
  updateUser,
  deleteUser
} from '../controllers/authController.js';

const router = express.Router();

// @route   POST /api/auth/register
// @desc    Register a new user
router.post('/register', validateRegister, registerUser);

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
router.post('/login', validateLogin, loginUser);

// @route   POST /api/auth/logout
// @desc    Logout user & clear secure token cookie
router.post('/logout', logoutUser);

// @route   GET /api/auth/me
// @desc    Get user profile details
router.get('/me', protect, getMe);

// @route   PUT /api/auth/profile
// @desc    Update personal user profile details
router.put('/profile', protect, updateProfile);

// @route   PUT /api/auth/password
// @desc    Update personal user password
router.put('/password', protect, updatePassword);

// @route   GET /api/auth/users
// @desc    Get all users (Admin only)
router.get('/users', protect, adminOnly, getUsers);

// @route   PUT /api/auth/users/:id
// @desc    Update a user profile/role (Admin only)
router.put('/users/:id', protect, adminOnly, updateUser);

// @route   DELETE /api/auth/users/:id
// @desc    Delete a user permanently (Admin only)
router.delete('/users/:id', protect, adminOnly, deleteUser);

export default router;
