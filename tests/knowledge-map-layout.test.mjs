import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layout, mapHeight, LABEL_HEIGHT } from '../assets/js/knowledge-map/layout.js';

const names = ['Data and visualization', 'Fairness and ethics', 'Generative AI', 'Human and machine thinking',
  'Human-AI collaboration', 'Research workflows', 'Trust and autonomy'];
const links = [[2, 4], [4, 5, 0], [4, 3], [4, 5], [6, 1], [2, 1], [2, 5], [3], [3], [0, 1], [0], [6], [4], [6, 4], [1]];
const data = {
  topics: names.map((name, i) => ({ id: `t${i}`, name, url: '#', count: links.filter((l) => l.includes(i)).length })),
  pieces: links.map((l, i) => ({ title: `Piece ${i}`, url: '#', topics: l.map((t) => `t${t}`) })),
};
const box = (t) => {
  const half = Math.max(t.r, t.labelWidth / 2);
  return { left: t.x - half, right: t.x + half, top: t.y - t.r, bottom: t.y + t.r + LABEL_HEIGHT };
};

for (const width of [256, 326, 420, 440, 599, 600, 640, 700, 818, 880, 960, 1120]) {
  const height = mapHeight(width);
  const result = layout(data, width, height);

  test(`${width}px: same input gives the same layout`, () => {
    assert.deepEqual(layout(data, width, height), result);
  });

  test(`${width}px: everything is inside the box`, () => {
    const boxes = [...result.topics.map(box),
      ...result.pieces.map((p) => ({ left: p.x - p.r, right: p.x + p.r, top: p.y - p.r, bottom: p.y + p.r }))];
    for (const b of boxes) {
      assert.ok(b.left >= 0 && b.right <= width && b.top >= 0 && b.bottom <= height, JSON.stringify(b));
    }
  });

  test(`${width}px: the map fills the card`, () => {
    const xs = [...result.topics, ...result.pieces].map((n) => n.x);
    const ys = [...result.topics, ...result.pieces].map((n) => n.y);
    assert.ok(Math.max(...xs) - Math.min(...xs) >= width * 0.65);
    assert.ok(Math.max(...ys) - Math.min(...ys) >= height * 0.65);
  });

  test(`${width}px: topics, labels and pieces do not cover each other`, () => {
    const boxes = result.topics.map(box);
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => {
      assert.ok(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top, 'topics overlap');
    }));
    for (const p of result.pieces) for (const b of boxes) {
      const inside = p.x + p.r > b.left && p.x - p.r < b.right && p.y + p.r > b.top && p.y - p.r < b.bottom;
      assert.ok(!inside, `${p.title} covers a topic`);
    }
    result.pieces.forEach((a, i) => result.pieces.slice(i + 1).forEach((b) => {
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r, 'pieces overlap');
    }));
  });
}
