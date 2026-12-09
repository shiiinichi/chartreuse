import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Radio } from '@chartreuse/ui';

const h = React.createElement;
const css = await readFile(new URL('../dist/lib/chartreuse.css', import.meta.url), 'utf8');

test('Radio is a native radio inside its label, described by its hint', () => {
  const markup = renderToStaticMarkup(h(Radio, { id: 'depth-full', name: 'depth', value: 'full', label: 'Full review', hint: 'Run the checks again.', className: 'extra' }));
  assert.match(markup, /^<label for="depth-full" class="cr-radio extra"><input [^>]*\/><span>/);
  for (const attribute of ['type="radio"', 'id="depth-full"', 'name="depth"', 'value="full"', 'aria-labelledby="depth-full-label"', 'aria-describedby="depth-full-hint"']) {
    assert.ok(markup.includes(attribute), attribute);
  }
  // The label text alone names it; the hint only describes it.
  assert.match(markup, /<span><span id="depth-full-label">Full review<\/span><small[^>]*id="depth-full-hint"[^>]*>Run the checks again\.<\/small><\/span><\/label>$/);
  // Without a hint there is nothing to describe it, and the type cannot be overridden.
  const plain = renderToStaticMarkup(h(Radio, { label: 'Quick pass', type: 'checkbox' }));
  assert.match(plain, /type="radio"/);
  assert.doesNotMatch(plain, /aria-describedby/);
});

test('the circle matches Checkbox, never shrinks, and sits on the label’s first line', () => {
  const circle = css.match(/\.cr-radio input\{([^}]*)\}/)[1];
  for (const rule of ['block-size:16px', 'inline-size:16px', 'accent-color:var(--cr-color-active)', 'margin:calc(.5625rem - 8px) 0 0']) {
    assert.ok(circle.includes(rule), rule);
  }
  // A grid column sized to the circle cannot be squeezed by a long label the way a flex item can.
  const row = css.match(/:where\(\.cr-radio\)\{([^}]*)\}/)[1];
  for (const rule of ['display:inline-grid', 'grid-template-columns:auto minmax(0,1fr)', 'align-items:start', 'align-content:center', 'column-gap:.625rem', 'min-block-size:28px']) {
    assert.ok(row.includes(rule), rule);
  }
  assert.match(css, /:is\(\.cr-switch,\.cr-checkbox,\.cr-radio\)\[data-hide-label\]>span:last-child\{/);
  assert.match(css, /:where\(\.cr-radio\)\[data-hide-label\]\{grid-template-columns:auto;column-gap:0\}/);
});
