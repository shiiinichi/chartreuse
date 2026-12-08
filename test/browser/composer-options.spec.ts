import { expect, test, type Locator, type Page } from '@playwright/test';

const fixture = '/test/browser/composer-options-fixture.html';

async function open(page: Page) {
  await page.goto(fixture);
  await expect(page.getByRole('heading', { name: 'Composer options fixture' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

const style = (locator: Locator, property: string) => locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);
const box = async (locator: Locator) => (await locator.boundingBox())!;

test('actions sit beside send, the footer gap from it, and a hint-less footer lets the controls fill the row', async ({ page }) => {
  await open(page);
  for (const [id, gap] of [['chat', 4], ['comments', 10]] as const) {
    const composer = page.getByTestId(id);
    const footer = composer.locator('.cr-message-composer-footer');
    const action = await box(composer.locator('.cr-message-composer-extra'));
    const send = await box(composer.locator('.cr-message-composer-send'));
    expect(Math.round(send.x - (action.x + action.width)), id).toBe(gap);
    expect(Math.abs(action.y + action.height / 2 - (send.y + send.height / 2)), id).toBeLessThanOrEqual(0.5);
    const footerBox = await box(footer);
    expect(Math.round(footerBox.x + footerBox.width - 8 - (send.x + send.width)), id).toBe(0);
    expect(await style(composer.locator('.cr-message-composer-hint'), 'position'), id).toBe('absolute');
  }
  const controls = await box(page.getByTestId('chat').locator('.cr-message-composer-controls'));
  const action = await box(page.getByTestId('chat').locator('.cr-message-composer-extra'));
  expect(Math.round(action.x - (controls.x + controls.width))).toBe(4);
  expect(await style(page.getByTestId('default').locator('.cr-message-composer-hint'), 'position')).toBe('static');
});

test('autoGrow sizes the field to the draft up to maxHeight, without a resize handle', async ({ page }) => {
  await open(page);
  const field = page.getByTestId('chat').getByRole('textbox');
  const one = (await box(field)).height;
  expect(one).toBeLessThan(40);
  expect(await style(field, 'resize')).toBe('none');
  await field.fill('One\nTwo\nThree');
  const three = (await box(field)).height;
  expect(three).toBeGreaterThan(one + 30);
  await field.fill(Array.from({ length: 20 }, (_, index) => `Line ${index}`).join('\n'));
  expect((await box(field)).height).toBe(120);
  expect((await box(page.getByTestId('default').getByRole('textbox'))).height).toBe(128);
});

test('a status shares the header row and the activity and body span below it; a divider notice is centred under a rule', async ({ page }) => {
  await open(page);
  const conversation = page.getByTestId('conversation');
  const message = conversation.locator('.cr-conversation-message[data-status]').first();
  const sender = await box(message.locator('header strong'));
  const status = await box(message.locator('.cr-conversation-status'));
  const time = await box(message.locator('header time, header .cr-conversation-time').first());
  const card = await box(message.getByTestId('card-context'));
  const body = await box(message.locator('.cr-conversation-body'));
  expect(Math.round(status.x - (sender.x + sender.width))).toBe(8);
  expect(time.x).toBeGreaterThan(status.x);
  expect(card.y).toBeGreaterThan(status.y + status.height - 1);
  expect(Math.round(card.x)).toBe(Math.round(sender.x));
  expect(Math.round(body.y - (card.y + card.height))).toBe(8);
  const plain = conversation.locator('.cr-conversation-message[data-status]').nth(1);
  expect(await plain.locator('.cr-conversation-status').count()).toBe(0);

  const notice = conversation.locator('.cr-conversation-message[data-role="system"]');
  expect(await style(notice, 'text-align')).toBe('center');
  expect(await style(notice, 'border-left-width')).toBe('0px');
  const rule = await notice.evaluate(element => { const s = getComputedStyle(element, '::before'); return [s.borderTopWidth, s.marginBottom]; });
  expect(rule).toEqual(['1px', '12px']);
  const noticeBox = await box(notice);
  const header = await box(notice.locator('header'));
  expect(Math.round(header.y - noticeBox.y)).toBe(13);
});

test('panel replies sit on a surface panel behind the light evergreen line, with a rule under the ask', async ({ page }) => {
  await open(page);
  const thread = page.getByTestId('panel-thread');
  const reply = thread.locator('.cr-comment-reply');
  expect(await style(reply, 'padding')).toBe('8px 12px');
  const surface = await page.evaluate(() => { const probe = document.createElement('span'); probe.style.color = 'var(--cr-color-surface)'; document.body.append(probe); const color = getComputedStyle(probe).color; probe.remove(); return color; });
  expect(await style(reply, 'background-color')).toBe(surface);
  expect(await style(thread.locator('.cr-comment-ask'), 'border-bottom-width')).toBe('1px');
  expect(await style(thread.locator('.cr-comment-ask'), 'padding-bottom')).toBe('10px');
  expect(await style(thread.locator('.cr-comment-thread-replies'), 'background-color')).not.toBe(await style(page.locator('body'), 'background-color'));
});

test('NavbarItem rows: a truncated label, a faint hover, and an evergreen current row with its marker', async ({ page }) => {
  await open(page);
  const row = page.getByTestId('row');
  const label = row.locator('.cr-navbar-item-label');
  expect(await label.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
  expect(await style(row, 'padding')).toBe('8px 12px');
  expect(await style(row, 'font-weight')).toBe('400');
  expect(await style(row, 'background-color')).toBe('rgba(0, 0, 0, 0)');
  await row.hover();
  expect(await style(row, 'background-color')).not.toBe('rgba(0, 0, 0, 0)');
  const current = page.getByTestId('row-current');
  const currentBox = await box(current);
  const marker = await current.evaluate(element => { const s = getComputedStyle(element, '::before'); return [s.top, s.width, s.content]; });
  expect(marker).toEqual(['8px', '3px', '""']);
  expect(await style(current, 'font-weight')).toBe('400');
  // The list's 260px content box: a row fills its width.
  expect(currentBox.width).toBe(260);
  const tuned = page.getByTestId('row-tuned');
  expect(await style(tuned, 'border-top-left-radius')).toBe('0px');
  expect(await style(tuned, 'border-top-width')).toBe('1px');
  expect(await tuned.evaluate(element => getComputedStyle(element, '::before').top)).toBe('10px');
  const plain = page.getByTestId('plain');
  expect([await style(plain, 'padding'), await style(plain, 'font-weight'), await style(plain, 'color'), await style(plain, 'background-color')]).toEqual(['0px', '600', 'rgb(10, 20, 30)', 'rgba(0, 0, 0, 0)']);
});
