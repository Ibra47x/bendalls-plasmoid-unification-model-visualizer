import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const source = html.match(/\/\/ <unified-layout>([\s\S]*?)\/\/ <\/unified-layout>/)?.[1];
const scale = Number(html.match(/const UNIFIED_SCALE = ([\d.]+);/)?.[1]);
const torusR = Number(html.match(/const TORUS_R = ([\d.]+);/)?.[1]);
const torusSY = Number(html.match(/const TORUS_SY = ([\d.]+);/)?.[1]);
const layout = new Function('TORUS_R', 'UNIFIED_SCALE', `${source}; return unifiedLayout();`)(torusR, scale);
const byZ = new Map(layout.map((slot) => [slot.z, slot]));

const add = (a, b) => a.map((x, i) => x + b[i]);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const unit = (a) => a.map((x) => x / Math.hypot(...a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// The same placement the page uses: a tile facing out along the torus normal.
function tile({ p, v, size, z }) {
  const u = -p * Math.PI * 2;
  const R = torusR * scale * 1.085;
  const radial = R * (1 + Math.cos(v));
  const centre = [radial * Math.sin(u), R * Math.sin(v) * torusSY, -radial * Math.cos(u)];
  const normal = unit([Math.cos(v) * Math.sin(u), Math.sin(v) / torusSY, -Math.cos(v) * Math.cos(u)]);
  const right = unit(cross([0, 1, 0], normal));
  const up = cross(normal, right);
  // Extruded housing including its bevel, slightly padded.
  const half = [(size + 0.1) / 2, (size * 0.94 + 0.1) / 2, 0.12];
  return { z, centre, axes: [right, up, normal], half };
}

// Separating-axis test for two oriented boxes.
function overlaps(a, b) {
  const axes = [...a.axes, ...b.axes];
  for (const x of a.axes) for (const y of b.axes) {
    const c = cross(x, y);
    if (Math.hypot(...c) > 1e-6) axes.push(unit(c));
  }
  const gap = sub(b.centre, a.centre);
  const reach = (box, axis) => box.axes.reduce((s, ax, i) => s + Math.abs(dot(ax, axis)) * box.half[i], 0);
  return axes.every((axis) => Math.abs(dot(gap, axis)) < reach(a, axis) + reach(b, axis));
}

test('unified view places elements 2–118 once each', () => {
  assert.deepEqual(layout.map((s) => s.z), Array.from({ length: 117 }, (_, i) => i + 2));
});

test('no two unified element tiles overlap', () => {
  const tiles = layout.map(tile);
  const clashes = [];
  for (let i = 0; i < tiles.length; i++) {
    for (let j = i + 1; j < tiles.length; j++) {
      if (overlaps(tiles[i], tiles[j])) clashes.push(`${tiles[i].z}/${tiles[j].z}`);
    }
  }
  assert.deepEqual(clashes, []);
});

test('each tone keeps one column in every octave', () => {
  const column = (theta, members) => members.forEach((z) => assert.equal(byZ.get(z).theta, theta, `Z=${z}`));
  column(0, [2, 10, 18, 36, 54, 86, 118]);
  column(22.5, [3, 11, 19, 37, 55, 87]);
  column(67.5, [5, 13, 21, 39, 57, 89]);
  column(180, [6, 14, 27, 45, 71, 104]);
  column(337.5, [9, 17, 35, 53, 85, 117]);
});

test('mid-tones mirror each other and never take the crest colour', () => {
  for (const [a, b] of [[22, 32], [26, 28], [40, 50], [58, 82], [69, 72]]) {
    assert.ok(Math.abs(byZ.get(a).theta + byZ.get(b).theta - 360) < 1e-9, `${a}/${b}`);
  }
  for (const z of [28, 29, 30, 31, 32]) assert.equal(byZ.get(z).side, 'after');
  for (const z of [22, 23, 24, 25, 26]) assert.equal(byZ.get(z).side, 'before');
});

test('every element from 105 to 118 has a sourced card', () => {
  const table = html.match(/const SUPERHEAVY = \{([\s\S]*?)\n    \};/)?.[1];
  for (let z = 105; z <= 118; z++) assert.match(table, new RegExp(`\\b${z}: \\[`));
});

test('representative isotope mass numbers agree with their sourced cards', () => {
  const data = html.match(/const UNIFIED_DATA = `([\s\S]*?)`/)?.[1]
    .split('|').map((row) => row.split(' '));
  const cards = html.match(/const SUPERHEAVY = \{([\s\S]*?)\n    \};/)?.[1];
  assert.equal(data.length, 118);
  for (let z = 105; z <= 118; z++) {
    const card = cards.match(new RegExp(`\\b${z}: \\[.*?, '([A-Za-z]+)-(\\d+),`));
    assert.ok(card, `isotope card Z=${z}`);
    assert.equal(data[z - 1][0], card[1], `symbol Z=${z}`);
    assert.equal(data[z - 1][2], card[2], `mass number Z=${z}`);
  }
});

test('element cards distinguish isotope mass numbers from atomic weights', () => {
  const helpers = html.match(/const hasIsotopeMassNumber = [\s\S]*?const elementMassText = [^\n]+;/)?.[0];
  const { elementMassLabel, elementMassText } = new Function(
    `${helpers}; return { elementMassLabel, elementMassText };`,
  )();
  // CIAAW radioactive-elements table, updated 2 Dec 2026, lists these
  // elements without standard atomic weights. Thorium, protactinium and
  // uranium have standard atomic weights and are deliberately excluded.
  const expected = new Set([43, 61, 84, 85, 86, 87, 88, 89, ...Array.from({ length: 26 }, (_, i) => i + 93)]);
  for (let z = 1; z <= 118; z++) {
    assert.equal(elementMassLabel(z), expected.has(z) ? 'Isotope Mass No.' : 'Atomic Weight', `Z=${z}`);
    assert.equal(elementMassText(z, 1), expected.has(z) ? '[1]' : '1', `Z=${z}`);
  }
});
