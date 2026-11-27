// Talks to server.js. Set EXPO_PUBLIC_API_URL to your machine's LAN address when testing on a phone.
const BASE = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4242';

export async function createPaymentIntent(cart) {
  const res = await fetch(BASE + '/create-payment-intent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: cart.map((l) => ({ id: l.id, qty: l.qty })) }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not start payment');
  return data; // { clientSecret, amount, demo }
}
