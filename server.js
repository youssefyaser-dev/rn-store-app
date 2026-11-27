// Minimal payment backend, Node 18+, no dependencies.
// Prices come from this file, never from the app, so the client cannot change the amount.
const http = require('http');

const PORT = process.env.PORT || 4242;
const STRIPE_KEY = process.env.STRIPE_SECRET_KEY || ''; // sk_test_... (test mode only)

const PRICES = { p1: 4900, p2: 1800, p3: 3500, p4: 1200, p5: 2600 };

function computeAmount(items) {
  if (!Array.isArray(items) || items.length === 0) throw new Error('Cart is empty');
  let amount = 0;
  for (const it of items) {
    const price = PRICES[it.id];
    const qty = Number(it.qty);
    if (!price) throw new Error('Unknown product ' + it.id);
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) throw new Error('Bad quantity');
    amount += price * qty;
  }
  return amount;
}

async function createIntent(amount) {
  const body = new URLSearchParams({
    amount: String(amount),
    currency: 'usd',
    'automatic_payment_methods[enabled]': 'true',
  });
  const res = await fetch('https://api.stripe.com/v1/payment_intents', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + STRIPE_KEY, 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const data = await res.json();
  if (!res.ok) throw new Error((data.error && data.error.message) || 'Stripe error');
  return data.client_secret;
}

const server = http.createServer((req, res) => {
  const send = (code, obj) => {
    res.writeHead(code, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type' });
    res.end(JSON.stringify(obj));
  };
  if (req.method === 'OPTIONS') return send(204, {});
  if (req.method === 'GET' && req.url === '/health') return send(200, { ok: true, demo: !STRIPE_KEY });
  if (req.method === 'POST' && req.url === '/create-payment-intent') {
    let raw = '';
    req.on('data', (c) => { raw += c; if (raw.length > 1e5) req.destroy(); });
    req.on('end', async () => {
      try {
        const { items } = JSON.parse(raw || '{}');
        const amount = computeAmount(items);
        if (!STRIPE_KEY) return send(200, { amount, demo: true, clientSecret: null });
        const clientSecret = await createIntent(amount);
        send(200, { amount, demo: false, clientSecret });
      } catch (e) {
        send(400, { error: e.message });
      }
    });
    return;
  }
  send(404, { error: 'Not found' });
});

if (require.main === module) server.listen(PORT, () => console.log('Payment server on :' + PORT + (STRIPE_KEY ? '' : ' (demo mode, no Stripe key)')));
module.exports = { computeAmount, server };
