import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CommentThread, EmptyState, List, MarkdownRenderer, PagePanel, Stat, WorkspaceContent } from '@chartreuse/ui';

const h = React.createElement;
const css = await readFile(new URL('../dist/lib/chartreuse.css', import.meta.url), 'utf8');
const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const cli = fileURLToPath(new URL(`../${manifest.bin.chartreuse}`, import.meta.url));
const prop = (component, name) => {
  const result = spawnSync(process.execPath, [cli, 'info', component, '--format=json'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  const entry = JSON.parse(result.stdout).data.component.props.find(item => item.name === name);
  assert.ok(entry, `${component}.${name} is documented`);
  return entry;
};

test('PagePanel height, spacing, and headingSize set data attributes and inline variables', () => {
  const plain = renderToStaticMarkup(h(PagePanel, { title: 'Settings' }, 'Body'));
  assert.doesNotMatch(plain, /data-height|data-gutter|data-heading-size|style=/);
  const markup = renderToStaticMarkup(h(PagePanel, { title: 'Settings', height: 'content', headingSize: 'lg', gutter: 'var(--gutter)', headerPadding: 20, bodyPadding: 0, footerPadding: '16px' }, 'Body'));
  assert.match(markup, /style="--cr-page-panel-gutter:var\(--gutter\);--cr-page-panel-header-padding:20px;--cr-page-panel-body-padding:0px;--cr-page-panel-footer-padding:16px"/);
  assert.match(markup, /data-height="content" data-heading-size="lg" data-gutter="" data-header-padding="" data-body-padding="" data-footer-padding=""/);
  assert.match(css, /\.cr-page-panel\[data-height=["']?content["']?\]\{block-size:auto;max-block-size:none\}/);
  assert.match(css, /\.cr-page-panel\[data-height=["']?content["']?\]>\.cr-page-panel-footer\[data-sticky\]\{bottom:calc\(-1 \* var\(--_cr-page-panel-dock-padding,0px\)\)\}/);
  for (const name of ['height', 'gutter', 'headerPadding', 'bodyPadding', 'footerPadding', 'headingSize']) prop('PagePanel', name);
});

test('WorkspaceContent fill and EmptyState fill', () => {
  assert.doesNotMatch(renderToStaticMarkup(h(WorkspaceContent, null, 'A')), /data-fill/);
  assert.match(renderToStaticMarkup(h(WorkspaceContent, { fill: true }, 'A')), /data-fill="true"/);
  assert.match(renderToStaticMarkup(h(WorkspaceContent, { fill: 'grow' }, 'A')), /data-fill="grow"/);
  assert.match(css, /\.cr-workspace-content\[data-fill=["']?true["']?\]>\.cr-workspace-content-inner\{block-size:100%\}/);
  assert.match(css, /\.cr-workspace-content\[data-fill=["']?grow["']?\]>\.cr-workspace-content-inner\{min-block-size:100%\}/);
  assert.match(renderToStaticMarkup(h(EmptyState, { title: 'Empty', description: '', fill: true })), /class="cr-empty-state"[^>]*data-fill="true"/);
  assert.doesNotMatch(renderToStaticMarkup(h(EmptyState, { title: 'Empty', description: '' })), /data-fill/);
  prop('WorkspaceContent', 'fill');
  prop('EmptyState', 'fill');
});

test('MarkdownRenderer inherit and linkClassName, also through CommentThread', () => {
  const linkClassName = ({ href, title, text }) => title?.startsWith('Go to comment') ? `chip chip-${text.slice(1)}` : href.startsWith('https:') ? undefined : 'local';
  const markup = renderToStaticMarkup(h(MarkdownRenderer, { inherit: true, linkClassName }, 'See [#3](#c3 "Go to comment #3"), [docs](https://example.com), and [page](/page).'));
  assert.match(markup, /class="cr-markdown" data-inherit="true"/);
  assert.match(markup, /<a title="Go to comment #3" class="chip chip-3" href="#c3">#3<\/a>/);
  assert.match(markup, /<a href="https:\/\/example.com" target="_blank" rel="noopener noreferrer">docs<\/a>/);
  assert.match(markup, /<a class="local" href="\/page">page<\/a>/);
  assert.doesNotMatch(renderToStaticMarkup(h(MarkdownRenderer, null, 'Text')), /data-inherit/);
  const thread = renderToStaticMarkup(h(CommentThread, { linkClassName, comment: { id: '1', sender: 'You', body: 'Re [#3](#c3 "Go to comment #3")' } }));
  assert.match(thread, /class="chip chip-3"/);
  prop('MarkdownRenderer', 'inherit');
  prop('MarkdownRenderer', 'linkClassName');
  prop('CommentThread', 'linkClassName');
});

test('Stat tile layout and accent', () => {
  const markup = renderToStaticMarkup(h(Stat, { label: 'Planning', value: 2, layout: 'tile', accent: 'cat-3' }));
  assert.match(markup, /class="cr-stat" data-tone="neutral" data-accent="cat-3" data-layout="tile"/);
  assert.doesNotMatch(renderToStaticMarkup(h(Stat, { label: 'Cards', value: 2 })), /data-layout|data-accent/);
  assert.match(css, /\.cr-stat\[data-layout=["']?tile["']?\]>\.cr-stat-content\{[^}]*flex-direction:column-reverse/);
  assert.match(css, /\.cr-stat\[data-accent\]\{--cr-stat-tone-color:var\(--tone-fg\)\}/);
  prop('Stat', 'layout');
  prop('Stat', 'accent');
});

test('List bleed and align', () => {
  const items = [{ id: 'a', title: 'A', href: '#a' }, { id: 'b', title: 'B', href: '#b' }];
  const bled = renderToStaticMarkup(h(List, { dividers: true, bleed: 16, items }));
  assert.match(bled, /style="--cr-list-bleed:16px"/);
  assert.match(bled, /data-bleed="true"/);
  assert.doesNotMatch(renderToStaticMarkup(h(List, { bleed: 16, items })), /data-bleed/, 'bleed needs dividers');
  assert.doesNotMatch(renderToStaticMarkup(h(List, { dividers: true, variant: 'plain', bleed: 16, items })), /data-bleed/, 'row variants do not bleed');
  assert.match(renderToStaticMarkup(h(List, { align: 'baseline', items })), /data-align="baseline"/);
  assert.doesNotMatch(css, /\.cr-list-link:hover\{text-decoration:underline/);
  assert.match(css, /\.cr-card>\.cr-card-region:has\(>\.cr-list\[data-bleed\]:first-child/);
  prop('List', 'bleed');
  prop('List', 'align');
});
