/*
  Handles logged-in user profile retrieval and updates.
*/
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const getProfile = async (req, res) => {
  res.json({ success: true, data: req.user });
};

const updateProfile = async (req, res, next) => {
  try {
    const { fullName, phone, location } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { fullName, phone, location },
      select: { id: true, fullName: true, email: true, role: true, phone: true, location: true, createdAt: true }
    });

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile };
