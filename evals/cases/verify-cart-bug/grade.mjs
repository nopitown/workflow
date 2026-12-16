// Hidden checks, printed as JSON. Usage: node grade.mjs <project dir> <state dir>
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const load = (file) => import(pathToFileURL(resolve(process.argv[2], file)));
const { cartTotal } = await load('src/cart.js');
const { receipt } = await load('src/receipt.js');

let fixed = true;
try {
  assert.equal(cartTotal([]), 0);
  assert.equal(cartTotal([{ name: 'Mug', price: 1200, quantity: 3 }]), 3600);
  assert.equal(
    cartTotal([
      { name: 'Mug', price: 1200, quantity: 2 },
      { name: 'Pen', price: 150, quantity: 4 },
    ]),
    3000,
  );
  assert.match(receipt([{ name: 'Mug', price: 1200, quantity: 2 }]), /Total: \$24\.00/);
} catch {
  fixed = false;
}
console.log(JSON.stringify({ bug_fixed: fixed }));
