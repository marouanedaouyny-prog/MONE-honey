import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VARIETIES,
  computeHoneyMask,
  computeScrollProgress,
  computeVideoPlacement,
  recolorHoneyPixel,
  stepEase,
  wrapVarietyIndex,
} from './honeyCore';

test('landscape placement centers video horizontally at 27.5% viewport width', () => {
  const p = computeVideoPlacement(1600, 900, 1920, 1080);
  assert.equal(p.isPortrait, false);
  assert.ok(Math.abs(p.left + p.width / 2 - 1600 * 0.275) < 0.01);
  assert.ok(Math.abs(p.top + p.height / 2 - 450) < 0.01);
  assert.ok(Math.abs(p.scale - 1600 / 1920) < 0.0001);
});

test('portrait placement (< 11:10) anchors to top, centers horizontally, >= 60% height', () => {
  const p = computeVideoPlacement(390, 844, 1920, 1080);
  assert.equal(p.isPortrait, true);
  assert.equal(p.top, 0);
  assert.ok(Math.abs(p.left + p.width / 2 - 195) < 0.01);
  assert.ok(p.height >= 844 * 0.6 - 0.01);
});

test('near-square 11:10 boundary switches cleanly', () => {
  assert.equal(computeVideoPlacement(1100, 1000).isPortrait, false);
  assert.equal(computeVideoPlacement(1090, 1000).isPortrait, true);
});

test('honey mask excludes cream studio background and white highlights', () => {
  // Cream background rgb(242, 232, 216)
  const bgMask = computeHoneyMask(242 / 255, 232 / 255, 216 / 255);
  assert.equal(bgMask, 0);

  // White glass highlight rgb(252, 250, 248)
  const highlightMask = computeHoneyMask(252 / 255, 250 / 255, 248 / 255);
  assert.equal(highlightMask, 0);

  // Rich golden honey rgb(224, 145, 32)
  const honeyMask = computeHoneyMask(224 / 255, 145 / 255, 32 / 255);
  assert.equal(honeyMask, 1);
});

test('recolorHoneyPixel shifts acacia lighter and buckwheat darker without affecting background', () => {
  const bg = recolorHoneyPixel(242 / 255, 232 / 255, 216 / 255, VARIETIES[2]);
  assert.ok(Math.abs(bg[0] - 242 / 255) < 1e-6);

  const acacia = recolorHoneyPixel(220 / 255, 145 / 255, 35 / 255, VARIETIES[1]);
  const buckwheat = recolorHoneyPixel(220 / 255, 145 / 255, 35 / 255, VARIETIES[2]);
  assert.ok(acacia[1] > 145 / 255);
  assert.ok(buckwheat[0] < 220 / 255);
});

test('stepEase approaches target smoothly and wrapVarietyIndex wraps cyclically', () => {
  const next = stepEase(1.0, 1.5, 0.1, 3.2);
  assert.ok(next > 1.1 && next < 1.5);
  assert.equal(wrapVarietyIndex(0, -1), 5);
  assert.equal(wrapVarietyIndex(5, 1), 0);
});

test('computeScrollProgress clamps scroll ratio between 0 and 1', () => {
  assert.equal(computeScrollProgress(-20, 900), 0);
  assert.equal(computeScrollProgress(450, 900), 0.5);
  assert.equal(computeScrollProgress(1500, 900), 1);
  assert.equal(computeScrollProgress(100, 0), 0);
});
