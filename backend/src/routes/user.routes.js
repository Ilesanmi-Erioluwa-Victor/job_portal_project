/*
  User profile API routes with Swagger documentation.
*/
const express = require('express');
const { getProfile, updateProfile } = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: Logged-in user profile
 */

/**
 * @swagger
 * /api/users/profile:
 *   get:
 *     summary: Get profile
 *     description: Returns the authenticated user's profile without password.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Profile returned }
 *       401: { description: Unauthorized }
 *       500: { description: Server error }
 */
router.get('/profile', protect, getProfile);

/**
 * @swagger
 * /api/users/profile:
 *   put:
 *     summary: Update profile
 *     description: Updates full name, phone, and location for the authenticated user.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName: { type: string }
 *               phone: { type: string }
 *               location: { type: string }
 *     responses:
 *       200: { description: Profile updated }
 *       401: { description: Unauthorized }
 *       500: { description: Server error }
 */
router.put('/profile', protect, updateProfile);

module.exports = router;
