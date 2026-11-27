// Run: node test.js   (checks cart maths and server pricing; no network needed)
const assert = require('assert');
const { computeAmount } = require('./server');

// cart.js uses ES module syntax, so load it through a tiny transform.
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/cart.js', 'utf8').replace(/export function/g, 'function') +
  '\nmodule.exports={addItem,changeQty,total,count};';
const m = { exports: {} };
new Function('module', src)(m);
const { addItem, changeQty, total, count } = m.exports;

let cart = addItem([], { id: 'p1', name: 'Canvas Backpack', price: 4900 });
cart = addItem(cart, { id: 'p1', name: 'Canvas Backpack', price: 4900 });
cart = addItem(cart, { id: 'p2', name: 'Steel Bottle', price: 1800 });
assert.strictEqual(count(cart), 3);
assert.strictEqual(total(cart), 4900 * 2 + 1800);
cart = changeQty(cart, 'p2', -1);
assert.strictEqual(cart.length, 1);

assert.strictEqual(computeAmount([{ id: 'p1', qty: 2 }, { id: 'p4', qty: 1 }]), 11000);
assert.throws(() => computeAmount([]), /empty/);
assert.throws(() => computeAmount([{ id: 'zzz', qty: 1 }]), /Unknown/);
assert.throws(() => computeAmount([{ id: 'p1', qty: 0 }]), /quantity/);
console.log('all tests passed');
