import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MarkdownRenderer } from '@chartreuse/ui';

const render = source => renderToStaticMarkup(React.createElement(MarkdownRenderer, null, source));

for (const tag of ['<br>', '<br/>', '<br />']) {
  test(`MarkdownRenderer preserves ${tag} in table headers, cells and nested formatting`, () => {
    const markup = render([
      `| Release${tag}step | Status |`,
      '| --- | --- |',
      `| Select a version.${tag}Build the archive.${tag}Check it. | **READY**${tag}Checksum recorded. |`,
      `| **First${tag}second** | [View${tag}details](/details) |`,
    ].join('\n'));
    assert.match(markup, /<th>Release<br\/>\s*step<\/th>/);
    assert.match(markup, /<td>Select a version\.<br\/>\s*Build the archive\.<br\/>\s*Check it\.<\/td>/);
    assert.match(markup, /<strong[^>]*>READY<\/strong><br\/>\s*Checksum recorded\./);
    assert.match(markup, /<strong[^>]*>First<br\/>\s*second<\/strong>/);
    assert.match(markup, /<a href="\/details">View<br\/>\s*details<\/a>/);
  });
}

test('table breaks leave literal code, other HTML, URL filtering and ordinary Markdown breaks alone', () => {
  const markup = render([
    '| Literal | Filtered |',
    '| --- | --- |',
    '| `<br>` and &lt;br&gt; | A<br class="hidden">B<i>C</i> |',
    '| [Link](javascript:void) | ![Image](javascript:void) |',
    '',
    'Outside<br>table  ',
    'Next line',
  ].join('\n'));
  assert.match(markup, /<code>&lt;br&gt;<\/code> and &lt;br&gt;/);
  assert.match(markup, /<td>ABC<\/td>/);
  assert.doesNotMatch(markup, /javascript:|<i>|class="hidden"/);
  assert.match(markup, /Outsidetable<br\/>\s*Next line/);
  assert.equal(markup.match(/<br\/>/g)?.length, 1);
});
