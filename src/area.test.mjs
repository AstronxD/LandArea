import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  combineFeetInches,
  convertArea,
  feetInchesLabel,
  parseSide,
  totalArea,
  triangleArea,
} from './area.js';

const close = (actual, expected, eps = 1e-6) =>
  assert.ok(Math.abs(actual - expected) < eps, `${actual} is not close to ${expected}`);

test('parseSide', () => {
  assert.equal(parseSide('12.5'), 12.5);
  assert.equal(parseSide('12,5'), 12.5);
  assert.equal(parseSide(' 7 '), 7);
  assert.ok(Number.isNaN(parseSide('')));
  assert.ok(Number.isNaN(parseSide('.')));
  assert.ok(Number.isNaN(parseSide('1.2.3')));
  assert.ok(Number.isNaN(parseSide('-4')));
});

test('triangleArea uses Heron\'s formula', () => {
  close(triangleArea('3', '4', '5').area, 6);
  close(triangleArea('10', '10', '10').area, 43.30127018922193);
  assert.equal(triangleArea('3', '4', '5').status, 'ok');
});

test('triangleArea reports empty and invalid input', () => {
  assert.equal(triangleArea('3', '', '5').status, 'empty');
  assert.equal(triangleArea('1', '2', '3').status, 'invalid'); // flat, not a triangle
  assert.equal(triangleArea('1', '2', '10').status, 'invalid');
  assert.equal(triangleArea('0', '4', '5').status, 'invalid');
  assert.equal(triangleArea('abc', '4', '5').status, 'invalid');
});

test('totalArea sums only valid triangles', () => {
  const r = totalArea([
    { a: '3', b: '4', c: '5' },
    { a: '6', b: '8', c: '10' },
    { a: '1', b: '2', c: '10' },
    { a: '', b: '', c: '' },
  ]);
  close(r.total, 30);
  assert.equal(r.counted, 2);
  assert.equal(r.invalid, 1);
});

test('convertArea: feet', () => {
  const r = convertArea(5476, 'ft'); // exactly 1 ropani
  close(r.sqFt, 5476);
  close(r.sqM, 508.737, 1e-3);
  assert.deepEqual([r.ropani, r.aana, r.paisa], [1, 0, 0]);
  close(r.daam, 0);

  const k = convertArea(72900 + 3645 + 182.25, 'ft'); // 1 bigha 1 kattha 1 dhur
  assert.deepEqual([k.bigha, k.kattha], [1, 1]);
  close(k.dhur, 1);
});

test('convertArea: metres', () => {
  const r = convertArea(100, 'm');
  close(r.sqM, 100);
  close(r.sqFt, 1076.3910416709722);
  // 1076.39 sq ft = 0 ropani 3 aana 0 paisa 2.32 daam
  assert.deepEqual([r.ropani, r.aana, r.paisa], [0, 3, 0]);
  close(r.daam, 2.3209, 1e-3);
});

test('convertArea: mixed ropani breakdown', () => {
  // 2 ropani 5 aana 3 paisa 2 daam
  const sqFt = 2 * 5476 + 5 * 342.25 + 3 * 85.5625 + 2 * 21.390625;
  const r = convertArea(sqFt, 'ft');
  assert.deepEqual([r.ropani, r.aana, r.paisa], [2, 5, 3]);
  close(r.daam, 2);
});

test('combineFeetInches', () => {
  assert.equal(combineFeetInches('', ''), '');
  assert.equal(combineFeetInches('12', ''), '12');
  assert.equal(combineFeetInches('12.5', ''), '12.5');
  assert.equal(combineFeetInches('12', '6'), '12.5');
  assert.equal(combineFeetInches('', '6'), '0.5');
  assert.equal(combineFeetInches('3', '18'), '4.5'); // more than 12 inches is allowed
  assert.equal(combineFeetInches('abc', '6'), 'invalid');
  assert.equal(combineFeetInches('3', '1.2.3'), 'invalid');
});

test('feet and inches feed the triangle area', () => {
  // 2'6" , 6' , 6'6"  is a 2.5-6-6.5 right triangle: area 7.5
  const r = triangleArea(
    combineFeetInches('2', '6'),
    combineFeetInches('6', ''),
    combineFeetInches('6', '6')
  );
  assert.equal(r.status, 'ok');
  close(r.area, 7.5);
  assert.equal(triangleArea(combineFeetInches('', ''), '6', '6.5').status, 'empty');
  assert.equal(triangleArea(combineFeetInches('x', ''), '6', '6.5').status, 'invalid');
  assert.equal(triangleArea(combineFeetInches('', '0'), '6', '6.5').status, 'invalid');
});

test('feetInchesLabel', () => {
  assert.equal(feetInchesLabel('12', '6'), '12′6″');
  assert.equal(feetInchesLabel('12.5', ''), '12.5');
  assert.equal(feetInchesLabel('', '6'), '6″');
});
