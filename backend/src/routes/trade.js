const express = require('express');
const axios = require('axios');
const prisma = require('../prismaClient');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

const COIN_IDS = {
  BTC: 'bitcoin', ETH: 'ethereum', USDT: 'tether', BNB: 'binancecoin',
  SOL: 'solana', XRP: 'ripple', ADA: 'cardano', DOGE: 'dogecoin',
};

async function getUsdPrice(symbol) {
  if (symbol === 'USD' || symbol === 'USDT') return 1;
  const id = COIN_IDS[symbol];
  if (!id) throw new Error(`Unsupported symbol: ${symbol}`);
  const { data } = await axios.get(`${process.env.COINGECKO_BASE}/simple/price`, {
    params: { ids: id, vs_currencies: 'usd' },
  });
  return data[id].usd;
}

async function getOrCreateWallet(userId, symbol) {
  return prisma.wallet.upsert({
    where: { userId_symbol: { userId, symbol } },
    update: {},
    create: { userId, symbol, balance: 0 },
  });
}

// POST /api/trade/buy  { spendSymbol: 'USD', spendAmount: 100, getSymbol: 'BTC' }
router.post('/buy', async (req, res) => {
  try {
    const { spendSymbol, spendAmount, getSymbol } = req.body;
    if (!spendSymbol || !getSymbol || !spendAmount || spendAmount <= 0) {
      return res.status(400).json({ error: 'spendSymbol, spendAmount and getSymbol are required' });
    }

    const spendWallet = await getOrCreateWallet(req.userId, spendSymbol);
    const fee = spendAmount * 0.001; // 0.1% fee, matches UI's "Network Fee" style line
    const totalSpend = spendAmount + fee;
    if (spendWallet.balance < totalSpend) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    const [spendPrice, getPrice] = await Promise.all([getUsdPrice(spendSymbol), getUsdPrice(getSymbol)]);
    const usdValue = spendAmount * spendPrice;
    const getAmount = usdValue / getPrice;

    await prisma.$transaction([
      prisma.wallet.update({
        where: { userId_symbol: { userId: req.userId, symbol: spendSymbol } },
        data: { balance: { decrement: totalSpend } },
      }),
      prisma.wallet.upsert({
        where: { userId_symbol: { userId: req.userId, symbol: getSymbol } },
        update: { balance: { increment: getAmount } },
        create: { userId: req.userId, symbol: getSymbol, balance: getAmount },
      }),
      prisma.transaction.create({
        data: { userId: req.userId, type: 'buy', symbol: getSymbol, amount: getAmount, fee, priceUsd: getPrice, status: 'completed' },
      }),
    ]);

    res.json({ getAmount, spentTotal: totalSpend, priceUsd: getPrice });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Buy order failed' });
  }
});

// POST /api/trade/sell  { sellSymbol: 'BTC', sellAmount: 0.001, receiveSymbol: 'USD' }
router.post('/sell', async (req, res) => {
  try {
    const { sellSymbol, sellAmount, receiveSymbol } = req.body;
    if (!sellSymbol || !receiveSymbol || !sellAmount || sellAmount <= 0) {
      return res.status(400).json({ error: 'sellSymbol, sellAmount and receiveSymbol are required' });
    }

    const sellWallet = await getOrCreateWallet(req.userId, sellSymbol);
    if (sellWallet.balance < sellAmount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    const [sellPrice, receivePrice] = await Promise.all([getUsdPrice(sellSymbol), getUsdPrice(receiveSymbol)]);
    const usdValue = sellAmount * sellPrice;
    const fee = usdValue * 0.001;
    const netUsd = usdValue - fee;
    const receiveAmount = netUsd / receivePrice;

    await prisma.$transaction([
      prisma.wallet.update({
        where: { userId_symbol: { userId: req.userId, symbol: sellSymbol } },
        data: { balance: { decrement: sellAmount } },
      }),
      prisma.wallet.upsert({
        where: { userId_symbol: { userId: req.userId, symbol: receiveSymbol } },
        update: { balance: { increment: receiveAmount } },
        create: { userId: req.userId, symbol: receiveSymbol, balance: receiveAmount },
      }),
      prisma.transaction.create({
        data: { userId: req.userId, type: 'sell', symbol: sellSymbol, amount: sellAmount, fee, priceUsd: sellPrice, status: 'completed' },
      }),
    ]);

    res.json({ receiveAmount, priceUsd: sellPrice });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Sell order failed' });
  }
});

// POST /api/trade/convert  { fromSymbol: 'ETH', fromAmount: 1, toSymbol: 'BTC' }
router.post('/convert', async (req, res) => {
  try {
    const { fromSymbol, fromAmount, toSymbol } = req.body;
    if (!fromSymbol || !toSymbol || !fromAmount || fromAmount <= 0) {
      return res.status(400).json({ error: 'fromSymbol, fromAmount and toSymbol are required' });
    }

    const fromWallet = await getOrCreateWallet(req.userId, fromSymbol);
    const networkFee = fromAmount * 0.001;
    if (fromWallet.balance < fromAmount + networkFee) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    const [fromPrice, toPrice] = await Promise.all([getUsdPrice(fromSymbol), getUsdPrice(toSymbol)]);
    const netAmount = fromAmount - networkFee;
    const toAmount = (netAmount * fromPrice) / toPrice;

    await prisma.$transaction([
      prisma.wallet.update({
        where: { userId_symbol: { userId: req.userId, symbol: fromSymbol } },
        data: { balance: { decrement: fromAmount } },
      }),
      prisma.wallet.upsert({
        where: { userId_symbol: { userId: req.userId, symbol: toSymbol } },
        update: { balance: { increment: toAmount } },
        create: { userId: req.userId, symbol: toSymbol, balance: toAmount },
      }),
      prisma.transaction.create({
        data: { userId: req.userId, type: 'convert', symbol: fromSymbol, toSymbol, amount: fromAmount, fee: networkFee, status: 'completed' },
      }),
    ]);

    res.json({ toAmount, rate: fromPrice / toPrice });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Convert failed' });
  }
});

module.exports = router;
