// Places topics and pieces in a fixed box. Same input, same output.

export const LABEL_HEIGHT = 22;
// Narrow screens get a tall map, so labels still have room.
export const mapHeight = (width) => (width < 600 ? 600 : width < 960 ? 380 : 440);

const LABEL_CHAR_WIDTH = 7.4;
const PIECE_RADIUS = 6;
const GAP = 8;
const EDGE = 4;
const ATTEMPTS = 40;

function random(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function keepInside(n, width, height) {
  n.x = clamp(n.x, n.halfW + EDGE, width - n.halfW - EDGE);
  n.y = clamp(n.y, n.up + EDGE, height - n.down - EDGE);
}

// Pushes overlapping boxes apart along the shorter direction.
function separate(nodes, width, height) {
  let overlaps = 0;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];
      const dx = b.x - a.x;
      const dy = b.y + (b.down - b.up) / 2 - (a.y + (a.down - a.up) / 2);
      const overX = a.halfW + b.halfW + GAP - Math.abs(dx);
      const overY = (a.up + a.down + b.up + b.down) / 2 + GAP - Math.abs(dy);
      if (overX <= 0.01 || overY <= 0.01) continue;
      overlaps++;
      if (overX < overY) {
        const push = (overX / 2) * (dx < 0 ? -1 : 1);
        a.x -= push;
        b.x += push;
      } else {
        const push = (overY / 2) * (dy < 0 ? -1 : 1);
        a.y -= push;
        b.y += push;
      }
    }
  }
  for (const n of nodes) keepInside(n, width, height);
  return overlaps;
}

// Spreads the settled layout over the whole box.
function fill(nodes, width, height) {
  const stretch = (axis, from, to) => {
    const values = nodes.map((n) => n[axis]);
    const min = Math.min(...values);
    const range = Math.max(...values) - min || 1;
    for (const n of nodes) n[axis] = from + ((n[axis] - min) / range) * (to - from);
  };
  stretch('x', width * 0.08, width * 0.92);
  stretch('y', 24, height - 40);
  for (const n of nodes) keepInside(n, width, height);
}

function crosses(a, b, c, d) {
  const side = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

// Lower is better: overlaps, then lines behind other topics, then crossings.
function score(topics, links, overlaps) {
  let total = overlaps * 1000;
  links.forEach(([a, b], i) => {
    total += Math.hypot(a.x - b.x, a.y - b.y) / 100;
    for (const [c, d] of links.slice(i + 1)) {
      if (a !== c && b !== d && crosses(a, b, c, d)) total += 2;
    }
    for (const t of topics) {
      if (t === a || t === b) continue;
      const corners = [
        { x: t.x - t.halfW, y: t.y - t.up }, { x: t.x + t.halfW, y: t.y + t.down },
        { x: t.x + t.halfW, y: t.y - t.up }, { x: t.x - t.halfW, y: t.y + t.down },
      ];
      if (crosses(a, b, corners[0], corners[1]) || crosses(a, b, corners[2], corners[3])) total += 5;
    }
  });
  return total;
}

function attempt(data, width, height, seed) {
  const next = random(seed);
  const topics = data.topics.map((topic) => {
    const r = 10 + 3 * Math.sqrt(topic.count);
    const labelWidth = topic.name.length * LABEL_CHAR_WIDTH;
    return { source: topic, r, labelWidth, halfW: Math.max(r, labelWidth / 2), up: r, down: r + LABEL_HEIGHT };
  });
  const order = topics.map((t) => [next(), t]).sort((a, b) => a[0] - b[0]);
  order.forEach(([, t], i) => {
    const angle = (2 * Math.PI * i) / order.length;
    t.x = width / 2 + Math.cos(angle) * width * 0.34;
    t.y = height / 2 + Math.sin(angle) * height * 0.32;
  });

  const byId = new Map(topics.map((t) => [t.source.id, t]));
  const links = [];
  const pieces = data.pieces.map((piece) => {
    const own = piece.topics.map((id) => byId.get(id));
    const r = PIECE_RADIUS;
    const node = {
      source: piece, r, halfW: r, up: r, down: r,
      x: own.reduce((sum, t) => sum + t.x, 0) / own.length + (next() - 0.5) * 80,
      y: own.reduce((sum, t) => sum + t.y, 0) / own.length + (next() - 0.5) * 80,
    };
    for (const t of own) links.push([node, t]);
    return node;
  });

  const nodes = [...topics, ...pieces];
  for (let step = 0; step < 220; step++) {
    const heat = 1 - step / 220;
    for (const n of nodes) {
      n.fx = (width / 2 - n.x) * 0.008;
      n.fy = (height / 2 - n.y) * 0.02;
    }
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = b.x - a.x || 0.1;
        const dy = b.y - a.y || 0.1;
        const force = 900 / Math.max(dx * dx + dy * dy, 100);
        const distance = Math.hypot(dx, dy);
        a.fx -= (dx / distance) * force;
        a.fy -= (dy / distance) * force;
        b.fx += (dx / distance) * force;
        b.fy += (dy / distance) * force;
      }
    }
    for (const [a, b] of links) {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distance = Math.hypot(dx, dy) || 1;
      const pull = (distance - 75) * 0.04;
      a.fx += (dx / distance) * pull;
      a.fy += (dy / distance) * pull;
      b.fx -= (dx / distance) * pull;
      b.fy -= (dy / distance) * pull;
    }
    for (const n of nodes) {
      n.x += clamp(n.fx, -12, 12) * heat;
      n.y += clamp(n.fy, -12, 12) * heat;
    }
    separate(nodes, width, height);
  }
  fill(nodes, width, height);
  let overlaps = 1;
  for (let i = 0; i < 600 && overlaps; i++) overlaps = separate(nodes, width, height);
  return { topics, pieces, score: score(topics, links, overlaps) };
}

export function layout(data, width, height) {
  let best;
  for (let seed = 1; seed <= ATTEMPTS; seed++) {
    const result = attempt(data, width, height, seed);
    if (!best || result.score < best.score) best = result;
  }
  return {
    topics: best.topics.map(({ source, x, y, r, labelWidth }) => ({ ...source, x, y, r, labelWidth })),
    pieces: best.pieces.map(({ source, x, y, r }) => ({ ...source, x, y, r })),
  };
}
