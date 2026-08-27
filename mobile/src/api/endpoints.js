import client from './client';

export const AuthAPI = {
  register: (email, password, fullName) => client.post('/auth/register', { email, password, fullName }),
  login: (email, password) => client.post('/auth/login', { email, password }),
  me: () => client.get('/auth/me'),
};

export const WalletAPI = {
  getBalances: () => client.get('/wallet'),
  deposit: (symbol, amount) => client.post('/wallet/deposit', { symbol, amount }),
  withdraw: (symbol, amount, address) => client.post('/wallet/withdraw', { symbol, amount, address }),
  history: (type = 'all') => client.get(`/wallet/history?type=${type}`),
};

export const MarketAPI = {
  prices: () => client.get('/market/prices'),
  chart: (symbol, days = '1') => client.get(`/market/chart/${symbol}?days=${days}`),
};

export const TradeAPI = {
  buy: (spendSymbol, spendAmount, getSymbol) => client.post('/trade/buy', { spendSymbol, spendAmount, getSymbol }),
  sell: (sellSymbol, sellAmount, receiveSymbol) => client.post('/trade/sell', { sellSymbol, sellAmount, receiveSymbol }),
  convert: (fromSymbol, fromAmount, toSymbol) => client.post('/trade/convert', { fromSymbol, fromAmount, toSymbol }),
};

export const OrdersAPI = {
  list: (status) => client.get(`/orders${status ? `?status=${status}` : ''}`),
  place: (order) => client.post('/orders', order),
  cancel: (id) => client.delete(`/orders/${id}`),
  cancelAll: () => client.delete('/orders'),
};

export const AlertsAPI = {
  list: () => client.get('/alerts'),
  create: (pair, condition, price) => client.post('/alerts', { pair, condition, price }),
  toggle: (id, enabled) => client.patch(`/alerts/${id}`, { enabled }),
  remove: (id) => client.delete(`/alerts/${id}`),
};

export const AccountAPI = {
  updateProfile: (data) => client.patch('/account/profile', data),
  updateSecurity: (data) => client.patch('/account/security', data),
  changePassword: (currentPassword, newPassword) => client.post('/account/change-password', { currentPassword, newPassword }),
  loginHistory: () => client.get('/account/login-history'),
};
