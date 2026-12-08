import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Code } from 'lucide-react';
import { Chip, ChipGroup } from '@chartreuse/ui';

const h = React.createElement;
const render = (props, ...children) => renderToStaticMarkup(h(Chip, props, ...children));
const css = await readFile(new URL('../dist/lib/chartreuse.css', import.meta.url), 'utf8');
const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const cli = fileURLToPath(new URL(`../${manifest.bin.chartreuse}`, import.meta.url));
const query = (...args) => {
  const result = spawnSync(process.execPath, [cli, ...args, '--format=json'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout).data;
};

test('a static Chip is plain text with a decorative icon, a muted detail, and the full text in its title', () => {
  const markup = render({ icon: Code, detail: ':319–330' }, 'chat.py');
  assert.match(markup, /^<span class="cr-chip">/);
  assert.match(markup, /<span class="cr-chip-body" title="chat.py:319–330"><svg[^>]*class="[^"]*cr-chip-icon[^"]*" aria-hidden="true"/);
  assert.match(markup, /<span class="cr-chip-label">chat.py<\/span><span class="cr-chip-detail">:319–330<\/span>/);
  assert.doesNotMatch(markup, /<button|<a |data-interactive|data-removable/);
});

test('title can be replaced or removed, and non-text labels get no default title', () => {
  assert.match(render({ title: 'Code: src/chat.py, lines 319–330' }, 'chat.py'), /title="Code: src\/chat.py, lines 319–330"/);
  assert.doesNotMatch(render({ title: '' }, 'chat.py'), /title=/);
  assert.doesNotMatch(render(null, h('code', null, 'chat.py')), /title=/);
  assert.doesNotMatch(render({ detail: '' }, 'chat.py'), /cr-chip-detail/);
});

test('onRemove adds a named remove button after the body', () => {
  const markup = render({ detail: ':319–330', onRemove() {} }, 'chat.py');
  assert.match(markup, /^<span class="cr-chip" data-removable="true"><span class="cr-chip-body" title="chat.py:319–330">/);
  assert.match(markup, /<\/span><button aria-label="Remove chat.py:319–330" title="Remove chat.py:319–330" type="button" class="cr-button cr-icon-button cr-chip-remove" data-variant="ghost" data-size="sm">/);
  const named = render({ onRemove() {}, removeLabel: 'Remove src/chat.py, lines 319–330 from message' }, 'chat.py');
  assert.match(named, /aria-label="Remove src\/chat.py, lines 319–330 from message" title="Remove src\/chat.py, lines 319–330 from message"/);
  assert.match(render({ onRemove() {} }, h('code', null, 'chat.py')), /aria-label="Remove"/);
});

test('onClick makes the body a button and href makes it a link, each with an optional accessible name', () => {
  const button = render({ onClick() {}, label: 'Open src/chat.py, lines 319–330', detail: ':319–330' }, 'chat.py');
  assert.match(button, /^<span class="cr-chip" data-interactive="true">/);
  assert.match(button, /<button type="button" class="cr-chip-body" aria-label="Open src\/chat.py, lines 319–330" title="chat.py:319–330">/);
  assert.match(render({ onClick() {}, detail: ':319–330' }, 'chat.py'), /<button type="button" class="cr-chip-body" aria-label="chat.py:319–330" title="chat.py:319–330">/, 'a detail keeps the name free of the flex-item space');
  assert.doesNotMatch(render({ onClick() {} }, 'chat.py'), /aria-label/);
  const link = render({ href: '#files/chat.py' }, 'chat.py');
  assert.match(link, /<a class="cr-chip-body" href="#files\/chat.py" title="chat.py">/);
  assert.doesNotMatch(link, /aria-label/);
});

test('a clickable, removable Chip renders two sibling buttons, never one inside the other', () => {
  const markup = render({ onClick() {}, onRemove() {}, removeLabel: 'Remove chat.py' }, 'chat.py');
  assert.equal(markup.match(/<button/g).length, 2);
  assert.match(markup, /<button type="button" class="cr-chip-body" title="chat.py">(?:(?!<button)[\s\S])*<\/button><button [^>]*class="cr-button cr-icon-button cr-chip-remove"/);
  assert.match(markup, /data-interactive="true" data-removable="true"/);
});

test('disabled turns off the body and the remove button', () => {
  const markup = render({ onClick() {}, onRemove() {}, disabled: true }, 'chat.py');
  assert.match(markup, /data-disabled="true"/);
  assert.equal(markup.match(/disabled=""/g).length, 2);
  const link = render({ href: '#files/chat.py', disabled: true }, 'chat.py');
  assert.match(link, /<a class="cr-chip-body" role="link" aria-disabled="true" title="chat.py">/);
  assert.doesNotMatch(link, /href=/);
});

test('native span attributes and className reach the outer span', () => {
  const markup = render({ id: 'ref-1', className: 'app-chip', 'data-kind': 'code', 'aria-describedby': 'hint' }, 'chat.py');
  assert.match(markup, /^<span id="ref-1" data-kind="code" aria-describedby="hint" class="cr-chip app-chip"/);
});

test('Chips wrap in the existing ChipGroup', () => {
  const markup = renderToStaticMarkup(h(ChipGroup, { label: 'References' }, h(Chip, null, 'chat.py'), h(Chip, null, 'agents.py')));
  assert.match(markup, /^<div role="group" aria-label="References" class="cr-chip-group"><span class="cr-chip"/);
});

test('the stylesheet sizes Chip like the sm controls and draws no focus styles', () => {
  const rule = selector => css.match(new RegExp(`(?:^|[\\s}])${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([^}]*)\\}`))?.[1] ?? '';
  assert.match(rule('.cr-chip'), /min-block-size:\s*32px/);
  assert.match(rule('.cr-chip'), /border-radius:\s*var\(--cr-radius-md\)/);
  assert.match(css, /\.cr-button\[data-size=['"]?sm['"]?\][^{]*\{[^}]*min-block-size:\s*32px/);
  const remove = rule('.cr-chip>.cr-button.cr-chip-remove') || rule('.cr-chip > .cr-button.cr-chip-remove');
  assert.match(remove, /block-size:\s*24px/);
  assert.match(remove, /margin:\s*3px/);
  assert.match(remove, /border-radius:\s*calc\(var\(--cr-radius-md\)\s*-\s*4px\)/);
  assert.doesNotMatch(css, /\.cr-chip[^{}]*:focus/);
});

test('the CLI documents Chip, groups it with the other chips, and finds it from common names', () => {
  const { component } = query('info', 'Chip');
  assert.equal(component.docsPath, '#components/chip');
  for (const name of ['children', 'icon', 'detail', 'title', 'href', 'onClick', 'label', 'onRemove', 'removeLabel', 'disabled']) {
    assert.ok(component.props.some(prop => prop.name === name), name);
  }
  assert.ok(component.notes.some(note => /two sibling Tab stops/.test(note)));
  assert.equal(query('info', 'input chip').component.name, 'Chip');
  const { components } = query('list');
  const group = name => components.find(entry => entry.name === name).group;
  assert.equal(group('Chip'), group('ToggleChip'));
  assert.equal(group('Chip'), group('ChipGroup'));
});
