const express = require('express');
const { v4: uuidv4 } = require('uuid');
const prisma = require('../prismaClient');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// GET /api/wallet - all balances for the logged-in user
router.get('/', async (req, res) => {
  const wallets = await prisma.wallet.findMany({ where: { userId: req.userId } });
  res.json({ wallets });
});

// POST /api/wallet/deposit  { symbol, amount }
// In production this would be triggered by a blockchain-watcher / webhook,
// not called directly by the client. Kept simple here for demo purposes.
router.post('/deposit', async (req, res) => {
  try {
    const { symbol, amount } = req.body;
    if (!symbol || !amount || amount <= 0) {
      return res.status(400).json({ error: 'symbol and a positive amount are required' });
    }

    const wallet = await prisma.wallet.upsert({
      where: { userId_symbol: { userId: req.userId, symbol } },
      update: { balance: { increment: amount } },
      create: { userId: req.userId, symbol, balance: amount, address: `demo_${uuidv4().slice(0, 12)}` },
    });

    await prisma.transaction.create({
      data: { userId: req.userId, type: 'deposit', symbol, amount, status: 'completed' },
    });

    res.json({ wallet });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Deposit failed' });
  }
});

// POST /api/wallet/withdraw  { symbol, amount, address }
router.post('/withdraw', async (req, res) => {
  try {
    const { symbol, amount, address } = req.body;
    if (!symbol || !amount || amount <= 0 || !address) {
      return res.status(400).json({ error: 'symbol, amount and address are required' });
    }

    const wallet = await prisma.wallet.findUnique({
      where: { userId_symbol: { userId: req.userId, symbol } },
    });
    if (!wallet || wallet.balance < amount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    const fee = symbol === 'BTC' ? 0.00001 : symbol === 'ETH' ? 0.0002 : 1;
    const total = amount + fee;
    if (wallet.balance < total) {
      return res.status(400).json({ error: 'Insufficient balance to cover network fee' });
    }

    await prisma.wallet.update({
      where: { userId_symbol: { userId: req.userId, symbol } },
      data: { balance: { decrement: total } },
    });

    const tx = await prisma.transaction.create({
      data: { userId: req.userId, type: 'withdraw', symbol, amount, fee, status: 'completed', txHash: `demo_${uuidv4()}` },
    });

    res.json({ transaction: tx });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Withdrawal failed' });
  }
});

// GET /api/wallet/history?type=all|deposit|withdraw|buy|sell|convert
router.get('/history', async (req, res) => {
  const { type } = req.query;
  const where = { userId: req.userId };
  if (type && type !== 'all') where.type = type;

  const transactions = await prisma.transaction.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  res.json({ transactions });
});

module.exports = router;
