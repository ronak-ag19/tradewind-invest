// Tradewind SPA — hash-routed screens with interactive flows (KYC, add funds,
// buy order, price alerts). Vanilla JS, no framework, no build step so it can
// be served straight from GitHub Pages. Screen markup lives in <template>s in
// index.html; this file renders the active route and wires up each flow.

const app = document.getElementById('app');

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = '✓ ' + msg;
  t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.hidden = true; }, 3500);
}

function portfolioValue() {
  return TW.holdings.reduce((sum, h) => sum + h.qty * priceOf(h.symbol), 0);
}

function mount(id) {
  const tpl = document.getElementById(id);
  app.innerHTML = '';
  app.appendChild(tpl.content.cloneNode(true));
}

function renderKycPill() {
  const pill = document.getElementById('kycPill');
  pill.textContent = 'KYC: ' + TW.kycStatus;
  pill.classList.toggle('ok', TW.kycStatus === 'Verified');
}

// ---------- Home ----------
function renderHome() {
  mount('screen-home');
  app.querySelector('[data-testid="portfolio-value"]').textContent = rupees(portfolioValue());
  app.querySelector('[data-testid="cash-balance"]').textContent = rupees(TW.cash);

  const holdings = app.querySelector('[data-testid="holdings"]');
  holdings.innerHTML = TW.holdings.length
    ? TW.holdings.map((h) => {
        const p = priceOf(h.symbol);
        const pl = (p - h.avg) * h.qty;
        return `<div class="row">
          <div><b>${h.symbol}</b> · ${h.qty} shares</div>
          <div class="right">${rupees(p * h.qty)} <span class="${pl >= 0 ? 'up' : 'down'}">${pl >= 0 ? '+' : ''}${rupees(pl)}</span></div>
        </div>`;
      }).join('')
    : '<div class="empty">No holdings yet — place your first buy order.</div>';

  const watch = app.querySelector('[data-testid="watchlist"]');
  watch.innerHTML = TW.stocks.map((s) => `<div class="row">
      <div><b>${s.symbol}</b> · ${s.name}</div>
      <div class="right">${rupees(s.price)}</div>
    </div>`).join('');
}

// ---------- KYC ----------
let kycStep = 1;
function renderKyc() {
  mount('screen-kyc');
  kycStep = 1;
  paintKycSteps();
  document.getElementById('kycForm').addEventListener('submit', (e) => {
    e.preventDefault();
    TW.kycStatus = 'Verified';
    renderKycPill();
    toast('KYC submitted — you\'re verified and ready to trade.');
    location.hash = '#/';
  });
}
function paintKycSteps() {
  const wrap = document.getElementById('kycSteps');
  if (wrap) wrap.innerHTML = [1, 2, 3, 4].map((n) =>
    `<span class="step ${n === kycStep ? 'active' : n < kycStep ? 'done' : ''}">${n}</span>`).join('');
}
window.kycNext = function (from) {
  const cur = app.querySelector(`[data-step="${from}"]`);
  const inputs = [...cur.querySelectorAll('input[required]')];
  if (inputs.some((i) => !i.value.trim())) { toast('Please fill in all fields first.'); return; }
  cur.hidden = true;
  kycStep = from + 1;
  app.querySelector(`[data-step="${kycStep}"]`).hidden = false;
  paintKycSteps();
};

// ---------- Add funds ----------
function renderAddFunds() {
  mount('screen-add-funds');
  document.getElementById('addFundsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const amt = Number(new FormData(e.target).get('amount')) || 0;
    if (amt <= 0) { toast('Enter an amount greater than zero.'); return; }
    TW.cash += amt;
    toast(`${rupees(amt)} added to your account.`);
    location.hash = '#/';
  });
}

// ---------- Buy ----------
function fillSymbolSelect(sel) {
  sel.innerHTML = TW.stocks.map((s) => `<option value="${s.symbol}">${s.symbol} · ${s.name} — ${rupees(s.price)}</option>`).join('');
}
function renderBuy() {
  mount('screen-buy');
  const sel = document.getElementById('buySymbol');
  const qty = document.getElementById('buyQty');
  fillSymbolSelect(sel);
  const est = app.querySelector('[data-testid="buy-estimate"]');
  const recalc = () => { est.textContent = rupees(priceOf(sel.value) * (Number(qty.value) || 0)); };
  sel.addEventListener('change', recalc);
  qty.addEventListener('input', recalc);
  recalc();
}
window.reviewOrder = function () {
  const sym = document.getElementById('buySymbol').value;
  const qty = Number(document.getElementById('buyQty').value) || 0;
  if (qty <= 0) { toast('Enter a quantity of at least 1.'); return; }
  const cost = priceOf(sym) * qty;
  app.querySelector('.card').innerHTML = `
    <h3>Review your order</h3>
    <div class="review"><span>Stock</span><b>${sym}</b></div>
    <div class="review"><span>Quantity</span><b>${qty}</b></div>
    <div class="review"><span>Estimated cost</span><b>${rupees(cost)}</b></div>
    <button class="btn btn-primary" data-testid="buy-place" onclick="placeOrder('${sym}', ${qty})">Place Order</button>`;
};
window.placeOrder = function (sym, qty) {
  const price = priceOf(sym);
  TW.orders.unshift({ id: 'ORD-' + Math.floor(1000 + Math.random() * 9000), symbol: sym, side: 'BUY', qty, price, status: 'Completed' });
  const h = TW.holdings.find((x) => x.symbol === sym);
  if (h) { h.avg = (h.avg * h.qty + price * qty) / (h.qty + qty); h.qty += qty; }
  else TW.holdings.push({ symbol: sym, qty, avg: price });
  toast(`Order placed — bought ${qty} ${sym}.`);
  location.hash = '#/orders';
};

// ---------- Alerts ----------
function renderAlerts() {
  mount('screen-alerts');
  fillSymbolSelect(document.getElementById('alertSymbol'));
  document.getElementById('alertForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const sym = document.getElementById('alertSymbol').value;
    TW.alerts.push({ symbol: sym, cond: fd.get('cond'), price: Number(fd.get('price')) });
    toast(`Alert set for ${sym}.`);
    paintAlerts();
    e.target.reset();
  });
  paintAlerts();
}
function paintAlerts() {
  const list = document.getElementById('alertList');
  if (!list) return;
  list.innerHTML = TW.alerts.length
    ? TW.alerts.map((a) => `<div class="row"><div><b>${a.symbol}</b> ${a.cond} ${rupees(a.price)}</div><div class="right up">Active</div></div>`).join('')
    : '<div class="empty">No active alerts.</div>';
}

// ---------- Orders ----------
function renderOrders() {
  mount('screen-orders');
  document.getElementById('orderList').innerHTML = TW.orders.map((o) =>
    `<div class="row"><div><b>${o.symbol}</b> · ${o.side} ${o.qty} @ ${rupees(o.price)}</div><div class="right"><span class="pill">${o.status}</span> <span class="muted">${o.id}</span></div></div>`).join('');
}

// ---------- Router ----------
const routes = {
  '#/': renderHome,
  '#/kyc': renderKyc,
  '#/add-funds': renderAddFunds,
  '#/buy': renderBuy,
  '#/alerts': renderAlerts,
  '#/orders': renderOrders,
};
function route() {
  const r = routes[location.hash] || renderHome;
  r();
  renderKycPill();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', route);
route();
