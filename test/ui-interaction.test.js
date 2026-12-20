const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const test = require('node:test');

const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8');

test('bottom dock passes clicks through except on its interactive controls', () => {
  assert.match(
    html,
    /\.dock\s*\{[^}]*pointer-events:\s*none\s*;/s,
    'the transparent dock wrapper must let lower 3D targets receive clicks',
  );
  assert.match(
    html,
    /\.dock\s+button\s*,\s*\.dock\s+input\[type="range"\]\s*\{[^}]*pointer-events:\s*auto\s*;/s,
    'mode buttons, burst button, and phase slider must remain interactive',
  );
});
