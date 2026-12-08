import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Plus } from 'lucide-react';
import { Button, ButtonSelect } from '@chartreuse/ui';

const h = React.createElement;
const css = await readFile(new URL('../dist/lib/chartreuse.css', import.meta.url), 'utf8');
const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const cli = fileURLToPath(new URL(`../${manifest.bin.chartreuse}`, import.meta.url));
const query = (...args) => {
  const result = spawnSync(process.execPath, [cli, ...args, '--format=json'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout).data;
};

test('compact is opt-in and marks the button with data-compact', () => {
  assert.doesNotMatch(renderToStaticMarkup(h(Button, { icon: Plus }, 'Add file')), /data-compact/);
  assert.doesNotMatch(renderToStaticMarkup(h(Button, { compact: false }, 'Add file')), /data-compact/);
  assert.match(renderToStaticMarkup(h(Button, { compact: true, size: 'sm' }, 'Add file')), /class="cr-button" data-variant="primary" data-size="sm" data-compact="true"/);
});

test('ButtonSelect passes compact to its trigger', () => {
  const options = [{ value: 'fast', label: 'Fast' }];
  const markup = renderToStaticMarkup(h(ButtonSelect, { compact: true, size: 'sm', icon: Plus, 'aria-label': 'Mode', options, defaultValue: 'fast' }));
  assert.match(markup, /<button[^>]*class="cr-button cr-button-select-trigger"[^>]*data-size="sm"[^>]*data-compact="true"/);
  assert.doesNotMatch(renderToStaticMarkup(h(ButtonSelect, { 'aria-label': 'Mode', options })), /data-compact/);
});

test('compact trims 4px of inline padding a side at each size and skips icon and link buttons', () => {
  // The built stylesheet is minified, so attribute values may lose their quotes.
  const rule = size => {
    const sized = size ? `\\[data-size='?${size}'?\\]` : '';
    const match = css.match(new RegExp(`\\.cr-button\\[data-compact\\]${sized}:not\\(\\.cr-icon-button,\\s*\\[data-variant='?link'?\\]\\)\\s*\\{([^}]*)\\}`));
    assert.ok(match, size ?? 'md');
    return match[1];
  };
  assert.match(rule(), /padding-inline:\s*\.75rem/);
  assert.match(rule('sm'), /padding-inline:\s*\.5rem/);
  assert.match(rule('lg'), /padding-inline:\s*1rem/);
});

test('the CLI documents compact on Button and ButtonSelect', () => {
  for (const name of ['Button', 'ButtonSelect']) {
    const { component } = query('info', name);
    const prop = component.props.find(entry => entry.name === 'compact');
    assert.ok(prop, name);
    assert.equal(prop.defaultValue, 'false');
    assert.match(prop.description, /8px at sm, 12px at md, and 16px at lg/);
  }
});
