// Mock market + account data for the Tradewind demo. No backend — everything
// lives in memory and resets on reload. Realistic enough to document real flows.
window.TW = {
  cash: 25000,
  stocks: [
    { symbol: 'ORBT', name: 'Orbit Logistics', price: 1284.5 },
    { symbol: 'NMBS', name: 'Nimbus Cloud', price: 3420.0 },
    { symbol: 'VRDA', name: 'Verda Foods', price: 512.75 },
    { symbol: 'HELX', name: 'Helix Pharma', price: 899.1 },
    { symbol: 'KITE', name: 'Kite Mobility', price: 156.4 },
  ],
  holdings: [
    { symbol: 'NMBS', qty: 3, avg: 3200 },
    { symbol: 'VRDA', qty: 12, avg: 480 },
  ],
  orders: [
    { id: 'ORD-1041', symbol: 'VRDA', side: 'BUY', qty: 12, price: 480, status: 'Completed' },
  ],
  alerts: [],
  kycStatus: 'Pending',
};

window.priceOf = (sym) => (window.TW.stocks.find((s) => s.symbol === sym) || {}).price || 0;
window.rupees = (n) => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
