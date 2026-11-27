// Sample catalogue. Prices are in cents (USD) to avoid float errors.
export const PRODUCTS = [
  { id: 'p1', name: 'Canvas Backpack', price: 4900, color: '#c8a27a', desc: 'Water resistant, 18L, laptop sleeve.' },
  { id: 'p2', name: 'Steel Bottle', price: 1800, color: '#8fb3c9', desc: 'Keeps drinks cold for 24 hours.' },
  { id: 'p3', name: 'Desk Lamp', price: 3500, color: '#e3c77a', desc: 'Dimmable LED with USB charging port.' },
  { id: 'p4', name: 'Notebook Set', price: 1200, color: '#b7c9a0', desc: 'Three A5 notebooks, dotted paper.' },
  { id: 'p5', name: 'Wireless Mouse', price: 2600, color: '#c1a3c9', desc: 'Quiet clicks, 12 month battery.' },
];

export const money = (cents) => '$' + (cents / 100).toFixed(2);
