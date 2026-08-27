const express = require('express');
const axios = require('axios');

const router = express.Router();

// Map our app's symbols to CoinGecko ids
const COIN_IDS = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  USDT: 'tether',
  BNB: 'binancecoin',
  SOL: 'solana',
  XRP: 'ripple',
  ADA: 'cardano',
  DOGE: 'dogecoin',
  AVAX: 'avalanche-2',
  MATIC: 'matic-network',
};

let cache = { data: null, ts: 0 };
const CACHE_MS = 15000; // refresh at most every 15s to respect rate limits

// GET /api/market/prices - live prices for all supported coins
router.get('/prices', async (req, res) => {
  try {
    const now = Date.now();
    if (cache.data && now - cache.ts < CACHE_MS) {
      return res.json(cache.data);
    }

    const ids = Object.values(COIN_IDS).join(',');
    const url = `${process.env.COINGECKO_BASE}/coins/markets`;
    const { data } = await axios.get(url, {
      params: { vs_currency: 'usd', ids, order: 'market_cap_desc', price_change_percentage: '24h' },
    });

    const bySymbol = {};
    for (const coin of data) {
      const symbol = Object.keys(COIN_IDS).find((s) => COIN_IDS[s] === coin.id);
      if (!symbol) continue;
      bySymbol[symbol] = {
        symbol,
        name: coin.name,
        price: coin.current_price,
        change24h: coin.price_change_percentage_24h,
        high24h: coin.high_24h,
        low24h: coin.low_24h,
        volume24h: coin.total_volume,
        image: coin.image,
      };
    }

    cache = { data: bySymbol, ts: now };
    res.json(bySymbol);
  } catch (err) {
    console.error('Market price fetch failed:', err.message);
    // Fall back to cached data if the upstream API is unreachable
    if (cache.data) return res.json(cache.data);
    res.status(502).json({ error: 'Could not fetch live market prices right now' });
  }
});

// GET /api/market/chart/:symbol?days=1
router.get('/chart/:symbol', async (req, res) => {
  try {
    const symbol = req.params.symbol.toUpperCase();
    const days = req.query.days || '1';
    const coinId = COIN_IDS[symbol];
    if (!coinId) return res.status(404).json({ error: 'Unsupported symbol' });

    const url = `${process.env.COINGECKO_BASE}/coins/${coinId}/market_chart`;
    const { data } = await axios.get(url, { params: { vs_currency: 'usd', days } });

    res.json({ symbol, prices: data.prices }); // [ [timestamp, price], ... ]
  } catch (err) {
    console.error('Chart fetch failed:', err.message);
    res.status(502).json({ error: 'Could not fetch chart data right now' });
  }
});

module.exports = router;
