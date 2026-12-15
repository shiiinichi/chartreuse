import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  Badge, Button, ButtonSelect, Checkbox, Disclosure, List, Navbar, NavbarItem, NavbarItemGroup, Radio, SplitButton, Switch, Tabs,
} from '@chartreuse/ui';

const h = React.createElement;
const css = await readFile(new URL('../dist/lib/chartreuse.css', import.meta.url), 'utf8');
const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const cli = fileURLToPath(new URL(`../${manifest.bin.chartreuse}`, import.meta.url));
const info = name => {
  const result = spawnSync(process.execPath, [cli, 'info', name, '--format=json'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout).data.component;
};
const prop = (component, name) => {
  const entry = info(component).props.find(item => item.name === name);
  assert.ok(entry, `${component}.${name} is documented`);
  return entry;
};

test('Navbar wrap={false} marks the bar, and NavbarItemGroup weight="regular" marks the group', () => {
  assert.doesNotMatch(renderToStaticMarkup(h(Navbar, { brand: 'Brand' })), /data-wrap/);
  assert.match(renderToStaticMarkup(h(Navbar, { brand: 'Brand', wrap: false })), /data-wrap="false"/);
  assert.match(renderToStaticMarkup(h(Navbar, { variant: 'workspace', brand: 'Brand', wrap: false })), /<nav[^>]*data-wrap="false"/);
  const link = h(NavbarItem, { href: '#a' }, 'A');
  assert.doesNotMatch(renderToStaticMarkup(h(NavbarItemGroup, null, link)), /data-weight/);
  assert.match(renderToStaticMarkup(h(NavbarItemGroup, { weight: 'regular' }, link)), /data-weight="regular"/);
  assert.match(css, /\.cr-navbar-item-group\[data-weight=["']?regular["']?\]>:is\(\.cr-navbar-item:where\(a\),:where\(a\)\)\{font-weight:400\}/);
  assert.equal(prop('Navbar', 'wrap').defaultValue, 'true');
  assert.equal(prop('NavbarItemGroup', 'weight').defaultValue, "'medium'");
});

test('Disclosure renders trailing content in the summary, and titleWeight and variant set data attributes', () => {
  const plain = renderToStaticMarkup(h(Disclosure, { title: 'Server' }, 'Body'));
  assert.doesNotMatch(plain, /cr-disclosure-trailing|data-title-weight|data-variant/);
  const markup = renderToStaticMarkup(h(Disclosure, { title: 'Server', trailing: h(Badge, null, '3 tools'), titleWeight: 'semibold', variant: 'plain' }, 'Body'));
  assert.match(markup, /data-title-weight="semibold" data-variant="plain"/);
  assert.match(markup, /<summary class="cr-disclosure-summary">.*<span class="cr-disclosure-title">Server<\/span><span class="cr-disclosure-trailing"><span class="cr-badge"[^>]*>3 tools<\/span><\/span><\/summary>/);
  assert.doesNotMatch(renderToStaticMarkup(h(Disclosure, { title: 'Server', trailing: null }, 'Body')), /cr-disclosure-trailing/);
  for (const name of ['trailing', 'titleWeight', 'variant']) prop('Disclosure', name);
});

test('Tabs countLoading replaces the count with a hidden placeholder', () => {
  const markup = renderToStaticMarkup(h(Tabs, { label: 'Views', items: [
    { value: 'one', label: 'One', count: 7, content: 'One' },
    { value: 'two', label: 'Two', count: 9, countLoading: true, content: 'Two' },
  ] }));
  assert.match(markup, />One<span>7<\/span><\/button>/);
  assert.match(markup, />Two<span class="cr-skeleton cr-tab-count-skeleton" aria-hidden="true"><\/span><\/button>/);
  assert.ok(!markup.includes('<span>9</span>'));
});

test('Tabs inset, panelPadding, and gap become CSS variables on the root', () => {
  const items = [{ value: 'a', label: 'A', content: 'A' }];
  assert.doesNotMatch(renderToStaticMarkup(h(Tabs, { label: 'Views', items })), /style=|data-inset|data-gap|data-panel-padding/);
  const markup = renderToStaticMarkup(h(Tabs, { label: 'Views', items, inset: 24, panelPadding: '24px 1rem 0', gap: 'clamp(4px, 1.5%, 12px)' }));
  assert.match(markup, /style="--cr-tabs-inset:24px;--cr-tabs-panel-padding:24px 1rem 0;--cr-tabs-gap:clamp\(4px, 1.5%, 12px\)"/);
  assert.match(markup, /data-inset="" data-panel-padding="" data-gap=""/);
  assert.match(renderToStaticMarkup(h(Tabs, { label: 'Views', items, panelPadding: 0 })), /--cr-tabs-panel-padding:0px/);
  for (const name of ['inset', 'panelPadding', 'gap']) prop('Tabs', name);
});

test('List flush drops the end padding of divided default lists', () => {
  const items = [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }];
  assert.match(renderToStaticMarkup(h(List, { dividers: true, flush: true, items })), /data-dividers="true" data-flush="true"/);
  assert.doesNotMatch(renderToStaticMarkup(h(List, { flush: true, items })), /data-flush/);
  assert.match(css, /\.cr-list\[data-dividers\]\[data-flush\]>\.cr-list-item:first-child\{padding-block-start:0\}/);
  assert.match(css, /\.cr-list\[data-dividers\]\[data-flush\]>\.cr-list-item:last-child\{padding-block-end:0\}/);
  assert.match(prop('List', 'flush').description, /With dividers/);
});

test('Badge wrap and ghost flush, Button wrap, and hidden Checkbox, Radio and Switch labels', () => {
  assert.match(renderToStaticMarkup(h(Badge, { wrap: true }, 'Waiting')), /data-wrap="true"/);
  assert.match(renderToStaticMarkup(h(Badge, { variant: 'ghost', flush: true }, 'Working')), /data-flush="true"/);
  assert.doesNotMatch(renderToStaticMarkup(h(Badge, { flush: true }, 'Soft')), /data-flush/, 'soft badges keep their padding');
  assert.match(renderToStaticMarkup(h(Button, { variant: 'link', wrap: true }, 'A long title')), /data-wrap="true"/);
  assert.doesNotMatch(renderToStaticMarkup(h(Button, null, 'Save')), /data-wrap/);
  for (const Control of [Checkbox, Radio, Switch]) {
    const markup = renderToStaticMarkup(h(Control, { label: 'Complete item 1', hideLabel: true }));
    assert.match(markup, /<label[^>]*data-hide-label="true"/);
    assert.match(markup, /Complete item 1/, 'the label text stays in the DOM as the accessible name');
  }
  for (const [component, name] of [['Badge', 'wrap'], ['Badge', 'flush'], ['Button', 'wrap'], ['Checkbox', 'hideLabel'], ['Radio', 'hideLabel'], ['Switch', 'hideLabel']]) {
    assert.equal(prop(component, name).defaultValue, 'false');
  }
});

test('SplitButton truncate wraps its text, and panelPadding and panelWidth reach the custom panel', () => {
  const options = [{ value: 'a', label: 'A' }];
  const truncated = renderToStaticMarkup(h(SplitButton, { truncate: true, menuLabel: 'Switch', options }, 'DEV-005'));
  assert.match(truncated, /data-truncate="true"/);
  assert.match(truncated, /<span class="cr-split-button-text">DEV-005<\/span>/);
  assert.doesNotMatch(renderToStaticMarkup(h(SplitButton, { menuLabel: 'Switch', options }, 'DEV-005')), /cr-split-button-text|data-truncate/);
  const panel = renderToStaticMarkup(h(ButtonSelect, { 'aria-label': 'Filters', panelPadding: 5, panelWidth: '20rem', content: 'Filters' }, 'Filters'));
  assert.match(panel, /class="cr-button-select-panel"[^>]*style="--cr-button-select-panel-padding:var\(--cr-space-5\);--cr-button-select-panel-width:20rem"/);
  assert.match(renderToStaticMarkup(h(ButtonSelect, { 'aria-label': 'Filters', panelPadding: 0, panelWidth: 240, content: 'Filters' }, 'Filters')),
    /--cr-button-select-panel-padding:0px;--cr-button-select-panel-width:240px/);
  const builtIn = renderToStaticMarkup(h(ButtonSelect, { 'aria-label': 'View', panelPadding: 5, options }));
  assert.doesNotMatch(builtIn, /--cr-button-select-panel-padding/, 'built-in option lists keep their own padding');
  assert.match(renderToStaticMarkup(h(SplitButton, { menuLabel: 'Agent', panelPadding: 4, content: 'Agent' }, 'Ask')), /--cr-button-select-panel-padding:var\(--cr-space-4\)/);
  for (const component of ['ButtonSelect', 'SplitButton']) for (const name of ['panelPadding', 'panelWidth']) prop(component, name);
  prop('SplitButton', 'truncate');
});

test('SegmentedControl and EmptyState expose their radius and icon tile hooks with the old defaults', () => {
  assert.match(css, /\.cr-segmented-track\{[^}]*border-radius:var\(--cr-segmented-radius,calc\(var\(--cr-radius-md\) \+ 4px\)\)/);
  assert.match(css, /\.cr-segmented-label\{[^}]*border-radius:max\(0px,\s*calc\(var\(--cr-segmented-radius,calc\(var\(--cr-radius-md\) \+ 4px\)\) - 4px\)\)/);
  assert.match(css, /\.cr-empty-state>\.cr-empty-state-icon\{[^}]*background:var\(--cr-empty-state-icon-bg,var\(--cr-color-success-bg\)\)/);
  assert.match(css, /\.cr-swimlane-empty \.cr-empty-state>\.cr-empty-state-icon\{background:var\(--cr-empty-state-icon-bg,var\(--cr-swimlane-tint\)\)\}/);
});
