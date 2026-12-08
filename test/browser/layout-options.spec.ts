import { expect, test, type Locator, type Page } from '@playwright/test';

const fixture = '/test/browser/layout-options-fixture.html';

async function open(page: Page) {
  await page.goto(fixture);
  await expect(page.getByRole('heading', { name: 'Layout options fixture' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

const style = (locator: Locator, property: string) => locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);
const box = async (locator: Locator) => (await locator.boundingBox())!;

test('a content-height PagePanel grows with its content and docks its footer on the scroller edge, over its padding', async ({ page }) => {
  await open(page);
  const scroller = page.getByTestId('scroller');
  const panel = page.getByTestId('content-panel');
  const footer = panel.locator('.cr-page-panel-footer');
  expect((await box(panel)).height).toBeGreaterThan(600);
  expect(await style(panel.locator('.cr-page-panel-body'), 'overflow-y')).toBe('visible');
  await scroller.scrollIntoViewIfNeeded();
  await expect(footer).toHaveAttribute('data-sticky', '');
  const scrollerBox = await box(scroller);
  await expect.poll(async () => Math.round((await box(footer)).y + (await box(footer)).height)).toBe(Math.round(scrollerBox.y + scrollerBox.height - 1));
  await expect(footer).toHaveAttribute('data-stuck', '');
  // At the end of the scroll the footer rests inside the panel's 1px border, above the scroller's 24px bottom padding.
  await scroller.evaluate(element => { element.scrollTop = element.scrollHeight; });
  await expect(footer).not.toHaveAttribute('data-stuck', '');
  const rest = await box(footer);
  expect(Math.round(scrollerBox.y + scrollerBox.height - 1 - (rest.y + rest.height))).toBe(25);
});

test('PagePanel gutter, section padding, and a large heading', async ({ page }) => {
  await open(page);
  const panel = page.getByTestId('content-panel');
  expect(await style(panel.locator('.cr-page-panel-header'), 'padding')).toBe('24px 30px');
  expect(await style(panel.locator('.cr-page-panel-body'), 'padding')).toBe('0px');
  expect(await style(panel.locator('.cr-page-panel-footer'), 'padding')).toBe('16px 30px');
  const heading = panel.locator('.cr-page-panel-heading > h2');
  expect([await style(heading, 'font-size'), await style(heading, 'font-weight'), await style(heading, 'line-height')]).toEqual(['27px', '650', '35.1px']);
  expect(await style(panel.locator('.cr-page-panel-description'), 'max-inline-size')).toBe('none');
  const fill = page.getByTestId('fill-panel');
  expect((await box(fill)).height).toBe(300);
  expect(await style(fill.locator('.cr-page-panel-header'), 'padding')).toBe('24px');
  expect(await style(fill.locator('.cr-page-panel-heading > h2'), 'font-size')).toBe('20px');
});

test('WorkspaceContent fill is exact; grow extends with content', async ({ page }) => {
  await open(page);
  const filled = page.getByTestId('filled');
  const inner = filled.locator('.cr-workspace-content-inner');
  expect((await box(inner)).height).toBe(300);
  expect(await style(inner, 'flex-direction')).toBe('column');
  expect((await box(page.getByTestId('filled-scroller'))).height).toBe(260);
  const grown = page.getByTestId('grown').locator('.cr-workspace-content-inner');
  expect((await box(grown)).height).toBe(300);
  expect((await box(page.getByTestId('grown-child'))).height).toBe(300);
});

test('EmptyState fill takes the free space and centres its content', async ({ page }) => {
  await open(page);
  const host = page.getByTestId('empty-host');
  const empty = host.locator('.cr-empty-state');
  expect((await box(empty)).height).toBe(360);
  expect((await box(empty)).width).toBe((await box(host)).width);
  const icon = await box(empty.locator('.cr-empty-state-icon'));
  const action = await box(empty.locator('p'));
  const top = icon.y - (await box(empty)).y;
  const bottom = (await box(empty)).y + 360 - (action.y + action.height);
  expect(Math.abs(top - bottom)).toBeLessThanOrEqual(1);
});

test('inherit takes the surrounding color and font', async ({ page }) => {
  await open(page);
  const markdown = page.getByTestId('muted').locator('.cr-markdown');
  expect([await style(markdown, 'color'), await style(markdown, 'font-size'), await style(markdown, 'line-height')]).toEqual(['rgb(82, 100, 95)', '15px', '22.5px']);
  expect(await style(markdown.locator('p').first(), 'font-size')).toBe('15px');
});

test('Stat tiles are 96px squares with a 3px colored top edge, the value above the label', async ({ page }) => {
  await open(page);
  for (const [id, accentVar, tintVar] of [['tile-info', '--cr-color-info', '--cr-color-info-bg'], ['tile-accent', '--cr-color-cat-3', '--cr-color-cat-3-bg']] as const) {
    const tile = page.getByTestId(id);
    const [accent, tint] = await tile.evaluate((element, names) => names.map(name => {
      const probe = document.createElement('span');
      probe.style.color = `var(${name})`;
      element.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    }), [accentVar, tintVar]);
    const tileBox = await box(tile);
    expect([tileBox.width, tileBox.height], id).toEqual([96, 96]);
    expect(await style(tile, 'border-top-width')).toBe('3px');
    expect(await style(tile, 'border-top-color')).toBe(accent);
    expect(await style(tile, 'background-color')).toBe(tint);
    expect(await style(tile.locator('.cr-stat-value'), 'color')).toBe(accent);
    const value = await box(tile.locator('.cr-stat-value'));
    const label = await box(tile.locator('.cr-stat-label'));
    expect(value.y).toBeLessThan(label.y);
    // The 3px top edge and 12px padding; the bottom has a 1px border. A two-line label pushes the value up instead.
    if (id === 'tile-info') {
      expect(Math.round(value.y - tileBox.y)).toBe(15);
      expect(Math.round(tileBox.y + tileBox.height - (label.y + label.height))).toBe(13);
    }
    expect([await style(tile.locator('.cr-stat-label'), 'font-size'), await style(tile.locator('.cr-stat-label'), 'font-weight')]).toEqual(['12px', '600']);
  }
  expect(await style(page.getByTestId('tile-neutral').locator('.cr-stat-value'), 'color')).toBe(await style(page.getByTestId('tile-neutral').locator('.cr-stat-description, .cr-stat-value'), 'color'));
});

test('bleeding rows run from card edge to card edge, with text 16px from each edge and no underline', async ({ page }) => {
  await open(page);
  const card = page.getByTestId('bleed-card');
  const cardBox = await box(card);
  const first = page.getByRole('list', { name: 'Pull request' }).locator(':scope > li').first();
  const row = await box(first);
  expect([Math.round(row.x - cardBox.x), Math.round(cardBox.x + cardBox.width - (row.x + row.width))]).toEqual([1, 1]);
  // The first row starts right under the header's 1px rule.
  const header = await box(card.locator('header').first());
  expect(Math.round(row.y - (header.y + header.height))).toBe(1);
  const last = page.getByRole('list', { name: 'Checks' }).locator(':scope > li').last();
  const lastBox = await box(last);
  expect(Math.round(cardBox.y + cardBox.height - 1 - (lastBox.y + lastBox.height))).toBe(0);
  for (const state of ['rest', 'hover']) {
    if (state === 'hover') await first.hover();
    // Hovering scrolls the row into view, so measure both boxes again.
    const [rowNow, content] = [await box(first), await box(first.locator('.cr-list-content'))];
    expect(Math.round(content.x - rowNow.x), state).toBe(16);
    expect(Math.round(content.y - rowNow.y), state).toBe(16);
    expect(await style(first.locator('.cr-list-link'), 'text-decoration-line'), state).toBe('none');
  }
  expect(await style(first, 'background-color')).not.toBe('rgba(0, 0, 0, 0)');
  expect(await style(first, 'border-top-left-radius')).toBe('0px');
  expect(await style(card, 'overflow-x')).toBe('clip');
  // Trailing badges sit on the title's baseline.
  const title = await first.locator('h4').evaluate(element => { const range = document.createRange(); range.selectNodeContents(element); return range.getBoundingClientRect().bottom; });
  const badge = await first.locator('.cr-badge').evaluate(element => { const range = document.createRange(); range.selectNodeContents(element); return range.getBoundingClientRect().bottom; });
  expect(Math.abs(title - badge)).toBeLessThanOrEqual(2);
  const facts = page.getByRole('list', { name: 'Facts' }).locator(':scope > li');
  expect(await style(facts.locator('.cr-list-trailing'), 'align-self')).toBe('baseline');
  expect(await style(facts, 'padding-left')).toBe('0px');
});
