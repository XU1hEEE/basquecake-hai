import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function build(contentDir = join(root, 'content')) {
  const out = mkdtempSync(join(tmpdir(), 'style-build-'));
  execFileSync('hugo', ['--contentDir', contentDir, '-d', out], { cwd: root });
  return (path) => readFileSync(join(out, path, 'index.html'), 'utf8');
}

function withPosts(posts) {
  const dir = mkdtempSync(join(tmpdir(), 'style-content-'));
  cpSync(join(root, 'content'), dir, { recursive: true });
  for (const [slug, frontMatter] of Object.entries(posts)) {
    mkdirSync(join(dir, 'posts', slug));
    writeFileSync(join(dir, 'posts', slug, 'index.md'), `+++\n${frontMatter}\n+++\n\nBody.\n`);
  }
  return dir;
}

const items = (html) => html.match(/<ol class="piece-list">[\s\S]*?<\/ol>/)[0].match(/<li>[\s\S]*?<\/li>/g);

test('Blog, Notes and Report use the homepage list, without cards or excerpts', () => {
  const page = build();
  for (const [path, count] of [['posts', 6], ['notes', 10], ['report', 1]]) {
    const html = page(path);
    assert.equal(items(html).length, count, path);
    assert.doesNotMatch(html, /post-entry|entry-content/);
  }
  const blog = page('posts');
  assert.match(blog, /Thoughts, experiments, and product ideas/);
  const post = items(blog).find((li) => li.includes('From Generative AI to Selective AI'));
  assert.match(post, /October 11, 2026/);
  assert.match(post, /<a href="\/tags\/generative-ai\/">Generative AI<\/a>, <a href="\/tags\/human-ai-collaboration\/">/);
  assert.match(page('.'), /<ol class="piece-list">/);
});

test('a topic page lists the pieces on that topic', () => {
  assert.equal(items(build()('tags/generative-ai')).length, 3);
});

test('a long section continues on a second page', () => {
  const posts = Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`extra-${i}`, `date = '2025-01-0${i + 1}'\ntitle = 'Extra ${i}'`]));
  const page = build(withPosts(posts));
  assert.equal(items(page('posts')).length, 10);
  assert.match(page('posts'), /class="next" href="\/posts\/page\/2\/"/);
  assert.equal(items(page('posts/page/2')).length, 2);
});

test('pieces without topics or a date, and awkward titles, are shown cleanly', () => {
  const list = items(build(withPosts({
    plain: "date = '2025-01-01'\ntitle = 'No topics'",
    undated: "title = 'No date'",
    awkward: "date = '2025-01-02'\ntitle = 'Why <b> & \"quotes\" matter'",
  }))('posts'));
  assert.doesNotMatch(list.find((li) => li.includes('No topics')), />on /);
  assert.doesNotMatch(list.find((li) => li.includes('No date')), /0001|piece-meta/);
  assert.ok(list.some((li) => li.includes('Why &lt;b&gt; &amp; &#34;quotes&#34; matter')));
});

test('the menu says Reports and shows search as an icon with a readable name', () => {
  const page = build();
  const menu = page('.').match(/<ul id="menu">[\s\S]*?<\/ul>/)[0];
  assert.match(menu, /href="[^"]*\/report\/"[^>]*>\s*<span\s*>Reports/);
  assert.match(menu, /href="[^"]*\/search\/"[^>]*>\s*<span\s*><svg[\s\S]*<\/svg><span class="visually-hidden">Search\s*<\/span>/);
  assert.match(page('report'), /<h1>Reports<\/h1>/);
});

test('Notes lists both courses and renders the weekly equations as MathML', () => {
  const page = build();
  const notes = page('notes');
  assert.match(notes, /href="\/notes\/page\/2\/"/);
  const earlier = items(page('notes/page/2'));
  assert.equal(earlier.length, 8);
  for (const entry of earlier) assert.match(entry, /\/notes\/hfai-course\//);
  for (const entry of items(notes)) {
    const [, path] = entry.match(/href="\/(notes\/cs264a-course\/[^/]+)\/"/);
    const lecture = page(path);
    assert.match(lecture, /<math\b/);
    assert.doesNotMatch(lecture, /<merror|\\\[|\\\(/);
  }
});
