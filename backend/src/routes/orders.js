const express = require('express');
const prisma = require('../prismaClient');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// GET /api/orders?status=open|filled|cancelled
router.get('/', async (req, res) => {
  const { status } = req.query;
  const where = { userId: req.userId };
  if (status) where.status = status;

  const orders = await prisma.order.findMany({ where, orderBy: { createdAt: 'desc' } });
  res.json({ orders });
});

// POST /api/orders  { pair: 'BTC/USDT', side: 'buy', type: 'limit', amount: 0.005, price: 62000 }
router.post('/', async (req, res) => {
  try {
    const { pair, side, type, amount, price } = req.body;
    if (!pair || !side || !type || !amount) {
      return res.status(400).json({ error: 'pair, side, type and amount are required' });
    }
    if (type === 'limit' && !price) {
      return res.status(400).json({ error: 'price is required for limit orders' });
    }

    const order = await prisma.order.create({
      data: { userId: req.userId, pair, side, type, amount, price: price || null },
    });
    res.status(201).json({ order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not place order' });
  }
});

// DELETE /api/orders/:id - cancel one open order
router.delete('/:id', async (req, res) => {
  const order = await prisma.order.findUnique({ where: { id: req.params.id } });
  if (!order || order.userId !== req.userId) return res.status(404).json({ error: 'Order not found' });
  if (order.status !== 'open') return res.status(400).json({ error: 'Only open orders can be cancelled' });

  const updated = await prisma.order.update({ where: { id: req.params.id }, data: { status: 'cancelled' } });
  res.json({ order: updated });
});

// DELETE /api/orders - cancel all open orders ("Cancel All" button in UI)
router.delete('/', async (req, res) => {
  await prisma.order.updateMany({
    where: { userId: req.userId, status: 'open' },
    data: { status: 'cancelled' },
  });
  res.json({ success: true });
});

module.exports = router;
