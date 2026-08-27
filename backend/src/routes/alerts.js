const express = require('express');
const prisma = require('../prismaClient');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// GET /api/alerts
router.get('/', async (req, res) => {
  const alerts = await prisma.priceAlert.findMany({ where: { userId: req.userId } });
  res.json({ alerts });
});

// POST /api/alerts  { pair: 'BTC/USDT', condition: 'above', price: 65000 }
router.post('/', async (req, res) => {
  const { pair, condition, price } = req.body;
  if (!pair || !condition || !price) {
    return res.status(400).json({ error: 'pair, condition and price are required' });
  }
  const alert = await prisma.priceAlert.create({ data: { userId: req.userId, pair, condition, price } });
  res.status(201).json({ alert });
});

// PATCH /api/alerts/:id  { enabled: false }
router.patch('/:id', async (req, res) => {
  const alert = await prisma.priceAlert.findUnique({ where: { id: req.params.id } });
  if (!alert || alert.userId !== req.userId) return res.status(404).json({ error: 'Alert not found' });
  const updated = await prisma.priceAlert.update({ where: { id: req.params.id }, data: { enabled: req.body.enabled } });
  res.json({ alert: updated });
});

// DELETE /api/alerts/:id
router.delete('/:id', async (req, res) => {
  const alert = await prisma.priceAlert.findUnique({ where: { id: req.params.id } });
  if (!alert || alert.userId !== req.userId) return res.status(404).json({ error: 'Alert not found' });
  await prisma.priceAlert.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

module.exports = router;
