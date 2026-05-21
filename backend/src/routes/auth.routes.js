/*
  Authentication API routes with Swagger documentation.
*/
const express = require('express');
const { register, login } = require('../controllers/auth.controller');
const { registerValidator, loginValidator } = require('../validators/auth.validator');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: User registration and login
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     description: Creates an employer or job seeker account and returns a JWT token.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [fullName, email, password, role]
 *             properties:
 *               fullName: { type: string }
 *               email: { type: string, format: email }
 *               password: { type: string, minLength: 6 }
 *               role: { type: string, enum: [EMPLOYER, JOBSEEKER] }
 *               phone: { type: string }
 *               location: { type: string }
 *     responses:
 *       201: { description: Registered successfully }
 *       400: { description: Validation error }
 *       409: { description: Email already exists }
 *       500: { description: Server error }
 */
router.post('/register', registerValidator, register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login a user
 *     description: Authenticates a user and returns a JWT token.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       200: { description: Logged in successfully }
 *       400: { description: Validation error }
 *       401: { description: Invalid credentials }
 *       500: { description: Server error }
 */
router.post('/login', loginValidator, login);

module.exports = router;
