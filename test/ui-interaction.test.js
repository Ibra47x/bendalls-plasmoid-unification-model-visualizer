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

test('number and class badges target the existing smooth chrome selector', () => {
  const badgeHandler = html.match(
    /function focusOnSectorBadge\(meta\) \{([\s\S]*?)\n    \}/,
  )?.[1];
  assert.ok(badgeHandler, 'expected the sector badge selection handler');
  assert.match(badgeHandler, /state\.selectedZ\s*=\s*null/);
  assert.match(badgeHandler, /beaconTargetPos\.copy\(worldPos\)/);
  assert.match(badgeHandler, /beaconTargetQuat\.copy\(q\)/);
  assert.match(badgeHandler, /beaconTargetScale\.set\(0\.5,\s*0\.5,\s*0\.5\)/);
  assert.match(html, /beaconMesh\.position\.lerp\(beaconTargetPos,\s*bioGlide\)/);
  assert.match(html, /beaconMesh\.quaternion\.slerp\(beaconTargetQuat,\s*bioGlide\)/);
});
