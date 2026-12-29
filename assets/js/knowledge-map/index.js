import { layout, mapHeight } from './layout.js';

const SVG = 'http://www.w3.org/2000/svg';

function svg(name, attributes = {}, parent) {
  const element = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  if (parent) parent.append(element);
  return element;
}

function draw(canvas, data, width) {
  const height = mapHeight(width);
  const { topics, pieces } = layout(data, width, height);
  const root = svg('svg', {
    width, height, viewBox: `0 0 ${width} ${height}`,
    role: 'group', 'aria-label': 'Map of topics and the pieces about them',
  });
  const tooltip = document.createElement('div');
  tooltip.className = 'knowledge-map-tooltip';
  tooltip.hidden = true;

  const lines = [];
  const topicById = new Map(topics.map((t) => [t.id, t]));
  for (const piece of pieces) {
    for (const id of piece.topics) {
      const topic = topicById.get(id);
      const element = svg('line', { x1: piece.x, y1: piece.y, x2: topic.x, y2: topic.y }, root);
      lines.push({ element, piece, topic });
    }
  }

  const dots = new Map();
  function highlight(node) {
    const near = new Set([node]);
    for (const { element, piece, topic } of lines) {
      const on = piece === node || topic === node;
      element.classList.toggle('is-on', on);
      if (on) near.add(piece).add(topic);
    }
    for (const [item, element] of dots) element.classList.toggle('is-on', near.has(item));
    root.classList.add('is-active');
    tooltip.hidden = !node.title;
    if (node.title) {
      tooltip.textContent = node.title;
      const half = tooltip.offsetWidth / 2;
      tooltip.style.left = `${Math.min(Math.max(node.x, half), width - half)}px`;
      const above = node.y - node.r - 8 - tooltip.offsetHeight;
      tooltip.style.top = `${above >= 0 ? above : node.y + node.r + 8}px`;
    }
  }
  let tapped = null;
  function clear() {
    tapped = null;
    root.classList.remove('is-active');
    tooltip.hidden = true;
  }

  function dot(node, kind, label) {
    const link = svg('a', { href: node.url, class: kind, 'aria-label': label }, root);
    // A larger invisible circle makes small dots easier to hit.
    svg('circle', { cx: node.x, cy: node.y, r: node.r + 6, class: 'hit' }, link);
    svg('circle', { cx: node.x, cy: node.y, r: node.r, class: 'dot' }, link);
    link.addEventListener('mouseenter', () => highlight(node));
    link.addEventListener('mouseleave', clear);
    link.addEventListener('focus', () => highlight(node));
    link.addEventListener('blur', clear);
    // Touch has no hover: the first tap shows the connections, the second opens the page.
    let touch = false;
    link.addEventListener('pointerdown', (event) => { touch = event.pointerType === 'touch'; });
    link.addEventListener('click', (event) => {
      if (!touch || tapped === node) return;
      event.preventDefault();
      highlight(node);
      tapped = node;
    });
    dots.set(node, link);
    return link;
  }

  for (const topic of topics) {
    const count = `${topic.count} ${topic.count === 1 ? 'piece' : 'pieces'}`;
    const link = dot(topic, 'topic', `Topic: ${topic.name}, ${count}`);
    svg('text', { x: topic.x, y: topic.y + topic.r + 16 }, link).textContent = topic.name;
  }
  for (const piece of pieces) dot(piece, 'piece', piece.title);

  canvas.replaceChildren(root, tooltip);
}

const section = document.querySelector('.knowledge-map');
if (section) {
  const data = JSON.parse(section.querySelector('#knowledge-map-data').textContent);
  const canvas = section.querySelector('.knowledge-map-canvas');
  let drawnWidth = 0;
  const update = () => {
    const width = Math.floor(canvas.clientWidth);
    if (!width || width === drawnWidth) return;
    draw(canvas, data, width);
    drawnWidth = width;
  };
  section.classList.add('has-map');
  try {
    update();
    let timer;
    new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(update, 120);
    }).observe(canvas);
  } catch (error) {
    section.classList.remove('has-map');
    throw error;
  }
}
