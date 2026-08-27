const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const prisma = require('../prismaClient');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// Starting balances for a brand-new account (demo funding, like a signup bonus)
const STARTER_WALLETS = [
  { symbol: 'USD', balance: 0 },
  { symbol: 'USDT', balance: 0 },
  { symbol: 'BTC', balance: 0 },
  { symbol: 'ETH', balance: 0 },
  { symbol: 'BNB', balance: 0 },
  { symbol: 'SOL', balance: 0 },
  { symbol: 'XRP', balance: 0 },
];

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password, fullName } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const referralCode = uuidv4().slice(0, 8).toUpperCase();

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        fullName,
        referralCode,
        wallets: { create: STARTER_WALLETS },
      },
    });

    const token = signToken(user.id);
    return res.status(201).json({
      token,
      user: { id: user.id, email: user.email, fullName: user.fullName, kycLevel: user.kycLevel },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    await prisma.loginHistory.create({
      data: { userId: user.id, ip: req.ip, device: req.headers['user-agent'] || 'unknown' },
    });

    const token = signToken(user.id);
    return res.json({
      token,
      user: { id: user.id, email: user.email, fullName: user.fullName, kycLevel: user.kycLevel },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Login failed' });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: {
      id: true, email: true, fullName: true, phone: true, avatarUrl: true,
      kycLevel: true, twoFactorEnabled: true, biometricEnabled: true,
      referralCode: true, createdAt: true,
    },
  });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user });
});

module.exports = router;
