const express = require('express');
const bcrypt = require('bcryptjs');
const prisma = require('../prismaClient');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// PATCH /api/account/profile  { fullName, phone, avatarUrl }
router.patch('/profile', async (req, res) => {
  const { fullName, phone, avatarUrl } = req.body;
  const user = await prisma.user.update({
    where: { id: req.userId },
    data: { fullName, phone, avatarUrl },
    select: { id: true, email: true, fullName: true, phone: true, avatarUrl: true },
  });
  res.json({ user });
});

// PATCH /api/account/security  { twoFactorEnabled, biometricEnabled }
router.patch('/security', async (req, res) => {
  const { twoFactorEnabled, biometricEnabled } = req.body;
  const user = await prisma.user.update({
    where: { id: req.userId },
    data: {
      ...(twoFactorEnabled !== undefined && { twoFactorEnabled }),
      ...(biometricEnabled !== undefined && { biometricEnabled }),
    },
    select: { twoFactorEnabled: true, biometricEnabled: true },
  });
  res.json({ user });
});

// POST /api/account/change-password  { currentPassword, newPassword }
router.post('/change-password', async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 8) {
    return res.status(400).json({ error: 'Valid current and new password (8+ chars) required' });
  }
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) return res.status(401).json({ error: 'Current password is incorrect' });

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { id: req.userId }, data: { passwordHash } });
  res.json({ success: true });
});

// GET /api/account/login-history
router.get('/login-history', async (req, res) => {
  const history = await prisma.loginHistory.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });
  res.json({ history });
});

module.exports = router;
