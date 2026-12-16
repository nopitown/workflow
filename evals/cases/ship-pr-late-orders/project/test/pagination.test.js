import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pageFrom } from '../src/shared/pagination.js';

test('caps the limit at 100', () => {
  assert.deepEqual(pageFrom({ limit: '500', offset: '20' }), { limit: 100, offset: 20 });
});
