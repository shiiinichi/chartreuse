import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AgentActivity, AgentActivityBranches } from '@chartreuse/ui';

const h = React.createElement;
const css = await readFile(new URL('../dist/lib/chartreuse.css', import.meta.url), 'utf8');

test('AgentActivityBranches is a labelled group around nested activity groups', () => {
  const markup = renderToStaticMarkup(h(AgentActivityBranches, { label: 'Sub-agents of Coordinator', className: 'extra' },
    h(AgentActivity, { label: 'Explorer', events: [] })));
  assert.match(markup, /^<div role="group" aria-label="Sub-agents of Coordinator" class="cr-agent-activity-branches extra"><details/);
});

test('the heading inset hook moves the line and footer with the heading, and branches reset it', () => {
  assert.match(css, /\.cr-agent-activity-summary\{[^}]*padding-inline-start:var\(--cr-agent-activity-inset,var\(--cr-space-2\)\)/);
  assert.match(css, /\.cr-agent-activity-content\{[^}]*margin-inline-start:calc\(15px - var\(--cr-space-2\) \+ var\(--cr-agent-activity-inset,var\(--cr-space-2\)\)\)/);
  assert.match(css, /\.cr-agent-activity-branches :is\(\.cr-agent-activity-content,\s*\.cr-agent-activity-branches\)\{margin-inline-start:15px\}/);
  assert.match(css, /\.cr-conversation-activity :is\(\.cr-agent-activity-content,\s*\.cr-agent-activity-branches\)\{margin-inline-start:calc\(15px - var\(--cr-space-2\)\)\}/);
});
