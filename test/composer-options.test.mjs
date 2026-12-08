import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CommentThread, Conversation, MessageComposer, NavbarItem } from '@chartreuse/ui';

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
const noop = () => {};

test('MessageComposer actions sit before send, a hint-less footer is marked, and autoGrow and maxHeight set the field', () => {
  const markup = renderToStaticMarkup(h(MessageComposer, { label: 'Message', hint: null, onSend: noop, controls: h('span', null, 'Model'), actions: h('button', { type: 'button' }, 'Attach'), autoGrow: true, maxHeight: 'min(25dvh, 360px)' }));
  assert.match(markup, /data-auto-grow="true" style="--cr-message-composer-max-height:min\(25dvh, 360px\)" data-max-height=""/);
  assert.match(markup, /<div class="cr-message-composer-footer" data-hint="none"><div class="cr-message-composer-controls"><span>Model<\/span><\/div><div class="cr-message-composer-hint"><\/div><div class="cr-message-composer-extra"><button type="button">Attach<\/button><\/div><div class="cr-message-composer-actions">/);
  const plain = renderToStaticMarkup(h(MessageComposer, { label: 'Message', onSend: noop }));
  assert.doesNotMatch(plain, /data-hint|cr-message-composer-extra|data-auto-grow|data-max-height/);
  assert.match(renderToStaticMarkup(h(MessageComposer, { label: 'Message', onSend: noop, maxHeight: 200 })), /--cr-message-composer-max-height:200px/);
  // The minified rule orders declarations its own way.
  const footer = css.match(/\.cr-message-composer-footer\{[^}]*\}/)[0];
  assert.match(footer, /gap:6px var\(--cr-message-composer-gap,10px\)/);
  assert.match(footer, /container:cr-message-composer-footer\/inline-size/);
  assert.match(css, /\.cr-message-composer\[data-auto-grow\]>\.cr-message-composer-input:not\(:placeholder-shown\)\{field-sizing:content\}/);
  for (const name of ['actions', 'autoGrow', 'maxHeight']) prop('MessageComposer', name);
});

test('Conversation status line and divider system notices', () => {
  const messages = [
    { id: '1', role: 'user', body: 'Hi', status: h('span', { className: 'badge' }, 'Failed') },
    { id: '2', role: 'user', body: 'Hello', status: null },
    { id: '3', role: 'user', body: 'Plain' },
    { id: '4', role: 'system', body: 'New conversation.' },
  ];
  const markup = renderToStaticMarkup(h(Conversation, { messages, systemMessages: 'divider' }));
  assert.match(markup, /class="cr-conversation" data-system="divider"/);
  assert.match(markup, /data-role="user" data-status="true"[^>]*><header class="cr-conversation-message-header"><strong[^>]*>You<\/strong><span class="cr-conversation-status"><span class="badge">Failed<\/span><\/span>/);
  assert.equal((markup.match(/data-status="true"/g) || []).length, 2, 'status: null keeps the layout');
  assert.equal((markup.match(/cr-conversation-status"/g) || []).length, 1, 'but renders no empty status');
  assert.doesNotMatch(renderToStaticMarkup(h(Conversation, { messages: [messages[3]] })), /data-system/);
  assert.match(css, /\.cr-conversation\[data-system=["']?divider["']?\] \.cr-conversation-message\[data-role=["']?system["']?\]:before\{content:""/);
  prop('Conversation', 'systemMessages');
});

test('CommentThread replyStyle="panel" marks the thread', () => {
  const thread = { comment: { id: '1', sender: 'You', body: 'Question' }, replies: [{ id: '2', sender: 'Agent', body: 'Answer' }] };
  assert.match(renderToStaticMarkup(h(CommentThread, { ...thread, replyStyle: 'panel' })), /<article[^>]*data-reply-style="panel"[^>]*class="cr-card cr-comment-thread"/);
  assert.doesNotMatch(renderToStaticMarkup(h(CommentThread, thread)), /data-reply-style/);
  assert.equal(prop('CommentThread', 'replyStyle').defaultValue, "'rule'");
});

test('NavbarItem row and plain variants', () => {
  const row = renderToStaticMarkup(h(NavbarItem, { href: '#b', variant: 'row', leading: h('code', null, 'GA-004'), trailing: h('small', null, '3/11'), 'aria-current': 'page' }, 'google-adk'));
  assert.match(row, /<a href="#b" aria-current="page" class="cr-navbar-item" data-variant="row"><span class="cr-navbar-item-leading"><code>GA-004<\/code><\/span><span class="cr-navbar-item-label">google-adk<\/span><span class="cr-navbar-item-trailing"><small>3\/11<\/small><\/span><\/a>/);
  assert.match(renderToStaticMarkup(h(NavbarItem, { href: '#g', variant: 'plain' }, 'Group')), /<a href="#g" class="cr-navbar-item" data-variant="plain">Group<\/a>/);
  assert.doesNotMatch(renderToStaticMarkup(h(NavbarItem, { href: '#a' }, 'A')), /data-variant/);
  assert.match(css, /\.cr-navbar-item\[data-variant=["']?row["']?\]\[aria-current=["']?page["']?\]:before\{[^}]*inset-block:var\(--cr-navbar-row-marker-inset,8px\)/);
  for (const name of ['variant', 'leading', 'trailing']) prop('NavbarItem', name);
});
