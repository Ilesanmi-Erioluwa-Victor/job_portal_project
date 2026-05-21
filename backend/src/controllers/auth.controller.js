/*
  Handles user registration and login with password hashing and JWT creation.
*/
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const createToken = (user) => {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

const removePassword = (user) => {
  const { password, ...safeUser } = user;
  return safeUser;
};

const register = async (req, res, next) => {
  try {
    const { fullName, email, password, role, phone, location } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { fullName, email, password: hashedPassword, role, phone, location }
    });

    res.status(201).json({
      success: true,
      data: { token: createToken(user), user: removePassword(user) }
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    res.json({
      success: true,
      data: { token: createToken(user), user: removePassword(user) }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login };
