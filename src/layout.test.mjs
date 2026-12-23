import assert from 'node:assert/strict';
import { test } from 'node:test';

import { layoutTriangles } from './layout.js';

const close = (actual, expected, eps = 1e-6) =>
  assert.ok(Math.abs(actual - expected) < eps, `${actual} is not close to ${expected}`);

const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
const sideLengths = (pts) => [dist(pts[0], pts[1]), dist(pts[1], pts[2]), dist(pts[2], pts[0])];
const sorted = (list) => [...list].sort((x, y) => x - y);
const area = (pts) =>
  Math.abs(
    (pts[1][0] - pts[0][0]) * (pts[2][1] - pts[0][1]) -
      (pts[2][0] - pts[0][0]) * (pts[1][1] - pts[0][1])
  ) / 2;

test('no valid triangles gives an empty figure', () => {
  const r = layoutTriangles([{ id: 1, a: '', b: '', c: '' }, { id: 2, a: '1', b: '2', c: '9' }]);
  assert.deepEqual(r, { shapes: [], width: 0, height: 0 });
});

test('a single triangle is drawn to its side lengths', () => {
  const r = layoutTriangles([{ id: 1, a: '3', b: '4', c: '5' }]);
  assert.equal(r.shapes.length, 1);
  const [ab, bc, ca] = sideLengths(r.shapes[0].points);
  close(ab, 3);
  close(bc, 4);
  close(ca, 5);
  close(r.width, 3);
  close(r.height, 4);
  assert.equal(r.shapes[0].joined, false);
});

test('a triangle with a matching side is joined on the outside of that edge', () => {
  // Two 3-4-5 triangles sharing the hypotenuse make a 3 x 4 rectangle.
  const r = layoutTriangles([
    { id: 1, a: '3', b: '4', c: '5' },
    { id: 2, a: '5', b: '4', c: '3' },
  ]);
  assert.equal(r.shapes.length, 2);
  assert.equal(r.shapes[1].joined, true);
  for (const s of r.shapes) {
    const lens = sorted(sideLengths(s.points));
    close(lens[0], 3);
    close(lens[1], 4);
    close(lens[2], 5);
    close(area(s.points), 6);
  }
  // Joined, not overlapping: together they cover a 12 sq unit box.
  close(r.width * r.height, 12);
});

test('a triangle with no matching side is drawn separately to the right', () => {
  const r = layoutTriangles([
    { id: 1, a: '3', b: '4', c: '5' },
    { id: 2, a: '10', b: '10', c: '10' },
  ]);
  assert.equal(r.shapes[1].joined, false);
  const firstMaxX = Math.max(...r.shapes[0].points.map((p) => p[0]));
  const secondMinX = Math.min(...r.shapes[1].points.map((p) => p[0]));
  assert.ok(secondMinX > firstMaxX);
  sorted(sideLengths(r.shapes[1].points)).forEach((len) => close(len, 10));
});

test('labels keep the card numbers when an invalid triangle is skipped', () => {
  const r = layoutTriangles([
    { id: 7, a: '3', b: '4', c: '5' },
    { id: 8, a: '1', b: '1', c: '5' },
    { id: 9, a: '6', b: '8', c: '10' },
  ]);
  assert.deepEqual(r.shapes.map((s) => s.number), [1, 3]);
  assert.deepEqual(r.shapes.map((s) => s.id), [7, 9]);
});

test('a chain of triangles keeps every side length', () => {
  const input = [
    { id: 1, a: '40', b: '50', c: '60' },
    { id: 2, a: '60', b: '45', c: '55' },
    { id: 3, a: '55', b: '30', c: '48.5' },
  ];
  const r = layoutTriangles(input);
  assert.equal(r.shapes.filter((s) => s.joined).length, 2);
  r.shapes.forEach((s, i) => {
    const want = sorted([input[i].a, input[i].b, input[i].c].map(Number));
    sorted(sideLengths(s.points)).forEach((len, k) => close(len, want[k]));
  });
});

test('each edge carries the length that was typed for it', () => {
  const r = layoutTriangles([
    { id: 1, a: '3', b: '4.0', c: '5' },
    { id: 2, a: '6', b: '5', c: '7' },
  ]);
  for (const s of r.shapes) {
    const real = sideLengths(s.points);
    s.lengths.forEach((text, i) => close(real[i], Number(text)));
  }
  assert.deepEqual(r.shapes[0].lengths, ['3', '4.0', '5']);
  assert.equal(r.shapes[1].joined, true);
  assert.equal(r.shapes[1].lengths[0], '5'); // edge 0 is the shared one
});

test('place moves a triangle through every matching position, then apart', () => {
  // Triangle 1 has two sides of 5, so triangle 2 (one side of 5) can sit on either,
  // each in two mirror images: 4 joined positions + standing apart = 5 options.
  const make = (place) =>
    layoutTriangles([
      { id: 1, a: '5', b: '5', c: '6' },
      { id: 2, a: '5', b: '3', c: '4', place },
    ]);
  const first = make(0);
  assert.equal(first.shapes[1].options, 5);
  assert.equal(first.shapes[1].option, 1);

  const seen = new Set();
  for (let place = 0; place < 5; place++) {
    const s = make(place).shapes[1];
    assert.equal(s.option, place + 1);
    assert.equal(s.joined, place < 4);
    const real = sideLengths(s.points);
    s.lengths.forEach((text, i) => close(real[i], Number(text)));
    close(area(s.points), 6);
    seen.add(s.points.map((p) => p.map((v) => v.toFixed(3)).join(',')).join(' '));
  }
  assert.equal(seen.size, 5); // all different
  assert.equal(make(5).shapes[1].option, 1); // wraps round
});

test('mirror images that look the same are offered once', () => {
  // An equilateral triangle on an equilateral triangle: one position per open edge.
  const r = layoutTriangles([
    { id: 1, a: '10', b: '10', c: '10' },
    { id: 2, a: '10', b: '10', c: '10' },
  ]);
  assert.equal(r.shapes[1].options, 4); // 3 edges + apart
  assert.equal(r.shapes[0].options, 1);
});
