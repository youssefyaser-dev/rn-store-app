// Pure cart logic, kept separate from the UI so it can be tested with plain Node.
export function addItem(cart, product) {
  const found = cart.find((l) => l.id === product.id);
  if (found) return cart.map((l) => (l.id === product.id ? { ...l, qty: l.qty + 1 } : l));
  return [...cart, { id: product.id, name: product.name, price: product.price, qty: 1 }];
}

export function changeQty(cart, id, delta) {
  return cart
    .map((l) => (l.id === id ? { ...l, qty: l.qty + delta } : l))
    .filter((l) => l.qty > 0);
}

export function total(cart) {
  return cart.reduce((sum, l) => sum + l.price * l.qty, 0);
}

export function count(cart) {
  return cart.reduce((n, l) => n + l.qty, 0);
}
