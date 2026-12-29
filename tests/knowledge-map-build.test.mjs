import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function build(contentDir = join(root, 'content'), env = {}) {
  const out = mkdtempSync(join(tmpdir(), 'km-build-'));
  execFileSync('hugo', ['--minify', '--contentDir', contentDir, '-d', out], { cwd: root, env: { ...process.env, ...env } });
  return { out, html: readFileSync(join(out, 'index.html'), 'utf8') };
}

function mapData(html) {
  const match = html.match(/<script[^>]*id="?knowledge-map-data"?[^>]*>([\s\S]*?)<\/script>/);
  assert.ok(match, 'map data is on the homepage');
  return JSON.parse(match[1]);
}

function copyContent() {
  const dir = mkdtempSync(join(tmpdir(), 'km-content-'));
  cpSync(join(root, 'content'), dir, { recursive: true });
  return dir;
}

function addPost(dir, slug, title, extra) {
  mkdirSync(join(dir, 'posts', slug));
  writeFileSync(join(dir, 'posts', slug, 'index.md'),
    `+++\ndate = '2026-01-01'\ntitle = '${title}'\n${extra}\n+++\n\nBody.\n`);
}

test('real content gives 8 topics, 25 pieces and 35 links that all resolve', () => {
  const { out, html } = build();
  const { topics, pieces } = mapData(html);
  assert.equal(topics.length, 8);
  assert.equal(pieces.length, 25);
  assert.equal(pieces.flatMap((p) => p.topics).length, 35);
  const ids = new Set(topics.map((t) => t.id));
  for (const p of pieces) for (const id of p.topics) assert.ok(ids.has(id), id);
  for (const t of topics) {
    assert.equal(t.count, pieces.filter((p) => p.topics.includes(t.id)).length);
  }
  for (const { url } of [...topics, ...pieces]) {
    assert.ok(existsSync(join(out, decodeURI(url), 'index.html')), url);
  }
  assert.match(html, /knowledge-map-list/);
});

test('drafts and untagged pieces stay off the map; awkward titles survive', () => {
  const dir = copyContent();
  addPost(dir, 'a-draft', 'A draft', "draft = true\ntags = ['Generative AI']");
  addPost(dir, 'no-tags', 'No tags', '');
  addPost(dir, 'empty-tags', 'Empty tags', 'tags = []');
  const awkward = 'Why </script> & "quotes" matter';
  addPost(dir, 'awkward', awkward, "tags = ['Generative AI']");
  const titles = mapData(build(dir).html).pieces.map((p) => p.title);
  assert.equal(titles.length, 26);
  assert.ok(titles.includes(awkward));
});

test('no card when nothing is tagged', () => {
  const dir = copyContent();
  for (const f of readdirSync(dir, { recursive: true })) {
    if (!f.endsWith('.md')) continue;
    const path = join(dir, f);
    writeFileSync(path, readFileSync(path, 'utf8').replace(/^tags = .*\n/m, ''));
  }
  assert.doesNotMatch(build(dir).html, /knowledge-map/);
});

test('the live homepage shows the real news, newest first', () => {
  const { html } = build();
  assert.match(html, /Big news :\)[\s\S]*Dec 24, 2026[\s\S]*Thai food[\s\S]*Nov 28, 2026[\s\S]*10–45[\s\S]*Nov 21, 2026[\s\S]*Hogwarts/);
  assert.doesNotMatch(html, /Example: /);
});

test('news shows published entries only, newest first, with links', () => {
  const dir = mkdtempSync(join(tmpdir(), 'km-data-'));
  const item = (date, text, extra = '') => `[[items]]\ndate = "${date}"\ntext = "${text}"\n${extra}\n`;
  writeFileSync(join(dir, 'news.toml'), item('2026-01-05', 'Older item')
    + item('2026-03-05', 'Newer [item](/posts/sel-ai/)') + item('2026-04-05', 'Hidden item', 'draft = true'));
  const { html } = build(undefined, { HUGO_DATADIR: dir });
  assert.match(html, /Mar 5, 2026[\s\S]*Newer <a href="?\/posts\/sel-ai\/"?>item<\/a>[\s\S]*Jan 5, 2026[\s\S]*Older item/);
  assert.doesNotMatch(html, /Hidden item/);
});
