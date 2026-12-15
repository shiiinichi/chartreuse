import { expect, test, type Locator, type Page } from '@playwright/test';

const fixture = '/test/browser/component-options-fixture.html';

async function open(page: Page) {
  await page.goto(fixture);
  await expect(page.getByRole('heading', { name: 'Component options fixture' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

const style = (locator: Locator, property: string) => locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);
const box = async (locator: Locator) => (await locator.boundingBox())!;

test('--cr-segmented-radius rounds the track and nests the options 4px inside it', async ({ page }) => {
  await open(page);
  const radii = async (id: string) => {
    const control = page.getByTestId(id);
    return [await style(control.locator('.cr-segmented-track'), 'border-top-left-radius'), await style(control.locator('.cr-segmented-label').first(), 'border-top-left-radius')];
  };
  // The fixture keeps Chartreuse's default 7px --cr-radius-md.
  expect(await radii('segmented-default')).toEqual(['11px', '7px']);
  expect(await radii('segmented-tight')).toEqual(['7px', '3px']);
  expect(await radii('segmented-square')).toEqual(['2px', '0px']);
});

test('wrap={false} keeps the navbar on one line with the links at the end and the brand clipped', async ({ page }) => {
  await open(page);
  const wrapping = await box(page.getByTestId('navbar-wrapping'));
  const single = page.getByTestId('navbar-single');
  const singleBox = await box(single);
  expect(singleBox.height).toBeLessThan(wrapping.height);
  const links = await box(single.locator('.cr-navbar-links'));
  const inner = await box(single.locator('.cr-navbar-inner'));
  const brand = single.locator('.cr-navbar-brand');
  const brandBox = await box(brand);
  expect(Math.abs(links.y + links.height / 2 - (brandBox.y + brandBox.height / 2))).toBeLessThanOrEqual(1);
  const padding = parseFloat(await style(single.locator('.cr-navbar-inner'), 'padding-right'));
  expect(Math.round(inner.x + inner.width - padding - (links.x + links.width))).toBe(0);
  // The links keep their full width; the brand gives way and clips.
  const group = single.getByRole('group', { name: 'Regular pages', exact: true });
  expect(await group.evaluate(element => element.scrollWidth - element.clientWidth)).toBe(0);
  expect(await brand.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
  expect(await style(brand, 'overflow-x')).toBe('hidden');
});

test('weight="regular" sets every navbar link, the current one included, to 400 in both variants', async ({ page }) => {
  await open(page);
  const weights = (name: string) => page.getByRole('group', { name, exact: true }).getByRole('link').evaluateAll(links => links.map(link => getComputedStyle(link).fontWeight));
  expect(await weights('Regular pages')).toEqual(['400', '400', '400']);
  expect(await weights('Regular default pages')).toEqual(['400', '400', '400']);
  expect(await weights('Wrapping pages')).toEqual(['550', '550', '550']);
  expect(await weights('Default pages')).toEqual(['550', '650', '550']);
  const regular = page.getByRole('group', { name: 'Regular pages', exact: true }).getByRole('link', { name: 'Board' });
  await regular.hover();
  expect(await style(regular, 'font-weight')).toBe('400');
});

for (const id of ['uncontrolled', 'controlled']) {
  test(`a ${id} Disclosure's trailing Switch toggles itself, not the row`, async ({ page }) => {
    await open(page);
    const row = page.getByTestId(id);
    const toggle = row.getByRole('switch');
    const isOpen = () => row.evaluate(element => (element as HTMLDetailsElement).open);
    await row.locator('.cr-switch-track').click();
    await expect(toggle).toBeChecked();
    expect(await isOpen()).toBe(false);
    await toggle.focus();
    await page.keyboard.press('Space');
    await expect(toggle).not.toBeChecked();
    await page.keyboard.press('Enter');
    expect(await isOpen()).toBe(false);
    // The badge is not a control, so it toggles the row like the title.
    await row.getByTestId(`${id}-badge`).click();
    await expect.poll(isOpen).toBe(true);
    await row.locator('summary .cr-disclosure-title').click();
    await expect.poll(isOpen).toBe(false);
    await expect(toggle).toHaveAccessibleName(/^Give agents the /);
  });
}

test('trailing content sits at the end of the summary, centred, 12px after the title', async ({ page }) => {
  await open(page);
  const row = page.getByTestId('uncontrolled');
  const summary = await box(row.locator('summary'));
  const trailing = await box(row.locator('.cr-disclosure-trailing'));
  const title = await box(row.locator('.cr-disclosure-title'));
  expect(Math.round(summary.x + summary.width - (trailing.x + trailing.width))).toBe(20);
  expect(Math.abs(trailing.y + trailing.height / 2 - (summary.y + summary.height / 2))).toBeLessThanOrEqual(0.5);
  expect(Math.round(trailing.x - (title.x + title.width))).toBe(12);
  for (const state of ['rest', 'hover']) {
    if (state === 'hover') await row.locator('summary').hover();
    expect(Math.round(summary.x + summary.width - (trailing.x + trailing.width)), state).toBe(20);
  }
});

test('titleWeight="semibold" sets the summary to 600 and keeps text that sets its own weight', async ({ page }) => {
  await open(page);
  const row = page.getByTestId('semibold');
  expect(await style(row.locator('summary'), 'font-weight')).toBe('600');
  expect(await style(row.getByTestId('muted'), 'font-weight')).toBe('400');
  expect(await style(page.getByTestId('uncontrolled').locator('summary'), 'font-weight')).toBe('550');
});

test('a plain Disclosure has no frame, a 4px rounded summary, and content flush below a 4px gap', async ({ page }) => {
  await open(page);
  const row = page.getByTestId('plain');
  const summary = row.locator('summary');
  expect(await style(row, 'border-top-width')).toBe('0px');
  expect(await style(row, 'background-color')).toBe('rgba(0, 0, 0, 0)');
  expect(await style(summary, 'padding')).toBe('4px');
  for (const state of ['open', 'hover']) {
    if (state === 'hover') await summary.hover();
    for (const corner of ['top-left', 'top-right', 'bottom-left', 'bottom-right']) expect(await style(summary, `border-${corner}-radius`), `${state} ${corner}`).toBe('7px');
  }
  const summaryBox = await box(summary);
  const body = await box(row.getByTestId('plain-body'));
  const frame = await box(row);
  expect(Math.round(body.y - (summaryBox.y + summaryBox.height))).toBe(4);
  expect([Math.round(body.x - frame.x), Math.round(frame.x + frame.width - (body.x + body.width))]).toEqual([0, 0]);
  expect(summaryBox.height).toBe(56);
});

test('Tabs inset, panelPadding, and gap set the tab list and panel spacing', async ({ page }) => {
  await open(page);
  const tabs = (name: string) => page.getByRole('tablist', { name });
  const panel = (id: string) => page.getByTestId(id).locator('xpath=..');
  expect(await style(tabs('Inset tabs'), 'padding-left')).toBe('24px');
  expect(await style(tabs('Inset tabs'), 'padding-right')).toBe('24px');
  expect(await style(tabs('Inset tabs'), 'padding-top')).toBe('3px');
  expect(await style(panel('inset-content'), 'padding')).toBe('20px 24px');
  const list = await box(tabs('Inset tabs'));
  const firstTab = await box(tabs('Inset tabs').getByRole('tab').first());
  expect(Math.round(firstTab.x - list.x)).toBe(24);
  expect(await style(panel('padded-content'), 'padding')).toBe('24px 24px 0px');
  // clamp(4px, 1.5%, 12px) of the 600px tab list's 552px content box is 8.28px.
  const padded = tabs('Padded tabs').getByRole('tab');
  const [first, second] = [await box(padded.nth(0)), await box(padded.nth(1))];
  expect(second.x - (first.x + first.width)).toBeCloseTo(8.28, 1);
  expect(await style(tabs('Default tabs'), 'padding-left')).toBe('3px');
  expect(await style(tabs('Default tabs'), 'column-gap')).toBe('20px');
  expect(await style(panel('default-content'), 'padding')).toBe('20px 0px');
});

test('a flush divided List drops only the outer padding', async ({ page }) => {
  await open(page);
  const items = page.getByRole('list', { name: 'Flush divided' }).locator(':scope > li');
  expect(await style(items.nth(0), 'padding-top')).toBe('0px');
  expect(await style(items.nth(0), 'padding-bottom')).toBe('12px');
  expect(await style(items.nth(1), 'padding-top')).toBe('12px');
  expect(await style(items.nth(1), 'padding-bottom')).toBe('12px');
  expect(await style(items.nth(2), 'padding-top')).toBe('12px');
  expect(await style(items.nth(2), 'padding-bottom')).toBe('0px');
  const divided = page.getByRole('list', { name: 'Divided', exact: true }).locator(':scope > li');
  expect(await style(divided.nth(0), 'padding-top')).toBe('12px');
});

test('Badge wrap fits a narrow container, ghost flush drops the inline padding, and soft badges keep it', async ({ page }) => {
  await open(page);
  const container = await box(page.getByTestId('badge-box'));
  const wrapped = await box(page.getByTestId('badge-wrap'));
  expect(wrapped.width).toBeLessThanOrEqual(container.width - 2);
  expect(wrapped.height).toBeGreaterThan(30);
  const nowrap = await box(page.getByTestId('badge-nowrap'));
  expect(nowrap.height).toBeLessThan(24);
  expect(await style(page.getByTestId('badge-ghost-flush'), 'padding-left')).toBe('0px');
  expect(await style(page.getByTestId('badge-ghost-flush'), 'padding-right')).toBe('0px');
  expect(await style(page.getByTestId('badge-ghost'), 'padding-left')).toBe('8px');
  expect(await style(page.getByTestId('badge-soft-flush'), 'padding-left')).toBe('8px');
});

test('Button wrap lets the label wrap; link buttons align it to the start', async ({ page }) => {
  await open(page);
  const link = page.getByTestId('link-wrap');
  expect((await box(link)).width).toBeLessThanOrEqual(160);
  expect((await box(link)).height).toBeGreaterThan(30);
  expect(await style(link, 'text-align')).toBe('start');
  const secondary = page.getByTestId('secondary-wrap');
  expect((await box(secondary)).width).toBeLessThanOrEqual(160);
  expect(await style(secondary, 'white-space')).toBe('normal');
  expect(await style(secondary, 'text-align')).not.toBe('start');
});

test('hideLabel keeps a Checkbox name and description but shows only the box', async ({ page }) => {
  await open(page);
  const hidden = page.getByRole('checkbox', { name: 'Complete checklist item 1' });
  // The hint sits inside the label, so it is part of the name as well as the description, as with a visible label.
  await expect(hidden).toHaveAccessibleName(/^Complete checklist item 1/);
  await expect(hidden).toHaveAccessibleDescription('A smaller step');
  const label = page.locator('label.cr-checkbox[data-hide-label]');
  expect((await box(label)).width).toBe(16);
  expect((await box(label.locator('span').last())).width).toBeLessThanOrEqual(1);
  await label.click();
  await expect(hidden).toBeChecked();
  expect((await box(page.locator('label.cr-checkbox:not([data-hide-label])'))).width).toBeGreaterThan(100);
});

test('SplitButton truncate ends the action text with an ellipsis and keeps the icon and menu segment', async ({ page }) => {
  await open(page);
  // data-testid reaches the action segment; the group is its parent.
  const action = page.getByTestId('split-truncate');
  const split = action.locator('xpath=..');
  const text = action.locator('.cr-split-button-text');
  expect(await text.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
  expect(await style(text, 'text-overflow')).toBe('ellipsis');
  expect((await box(split)).width).toBeLessThanOrEqual(120);
  const icon = await box(action.locator('svg'));
  expect([icon.width, icon.height]).toEqual([16, 16]);
  const menu = await box(split.locator('.cr-split-button-menu'));
  expect(menu.width).toBeGreaterThanOrEqual(32);
  const actionBox = await box(action);
  const textBox = await box(text);
  expect(Math.abs(textBox.y + textBox.height / 2 - (actionBox.y + actionBox.height / 2))).toBeLessThanOrEqual(0.5);
  expect(await page.getByTestId('split-full').locator('.cr-split-button-text').count()).toBe(0);
});

test('panelPadding and panelWidth size the custom popover', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Filters' }).click();
  const panel = page.locator('.cr-button-select-panel:popover-open');
  await expect(panel).toBeVisible();
  expect(await style(panel, 'padding')).toBe('20px');
  expect((await box(panel)).width).toBe(320);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Default panel' }).click();
  expect(await style(page.locator('.cr-button-select-panel:popover-open'), 'padding')).toBe('8px');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Agent', exact: true }).click();
  const agent = page.locator('.cr-button-select-panel:popover-open');
  expect(await style(agent, 'padding')).toBe('16px');
  expect((await box(agent)).width).toBe(240);
});

test("an empty lane's EmptyState tile takes the lane tint; elsewhere it stays the success tint", async ({ page }) => {
  await open(page);
  const lane = page.getByTestId('lane-warning');
  const tile = await style(lane.locator('.cr-empty-state-icon'), 'background-color');
  const tint = await lane.evaluate(element => {
    const probe = document.createElement('span');
    probe.style.backgroundColor = 'var(--cr-swimlane-tint)';
    element.append(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
  });
  expect(tile).toBe(tint);
  const plain = await style(page.getByTestId('plain-empty').locator('.cr-empty-state-icon'), 'background-color');
  const success = await page.evaluate(() => {
    const probe = document.createElement('span');
    probe.style.backgroundColor = 'var(--cr-color-success-bg)';
    document.body.append(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
  });
  expect(plain).toBe(success);
  expect(tile).not.toBe(plain);
});

test('a flush TextField is a full-width bar with a rule below, on its panel’s edges, in a Form too', async ({ page }) => {
  await open(page);
  const panel = await box(page.getByTestId('flush-panel'));
  const input = page.getByTestId('flush-input');
  const field = await box(input);
  // Inside the panel's 1px border on every side but the bottom, where the list follows; md height.
  expect([field.x - panel.x, field.y - panel.y, panel.x + panel.width - (field.x + field.width), field.height]).toEqual([1, 1, 1, 40]);
  expect(await style(input, 'border-top-width')).toBe('0px');
  expect(await style(input, 'border-left-width')).toBe('0px');
  expect(await style(input, 'border-bottom-width')).toBe('1px');
  expect(await style(input, 'border-bottom-left-radius')).toBe('0px');
  expect(await style(input, 'background-color')).toBe('rgba(0, 0, 0, 0)');
  const rule = await style(input, 'border-bottom-color');
  expect(rule).toBe(await style(page.getByTestId('flush-panel'), 'border-top-color'));
  // The icon sits 12px in, the text 36px in, and the list starts right below the rule.
  const icon = await box(page.getByTestId('flush-panel').locator('.cr-input-wrap > svg'));
  expect(icon.x - field.x).toBe(12);
  expect(await style(input, 'padding-left')).toBe('36px');
  expect((await box(page.getByTestId('flush-list'))).y).toBe(field.y + field.height);
  // The rule keeps its colour on hover and is drawn twice as heavy, inside, in the focus colour on focus.
  await input.hover();
  expect(await style(input, 'border-bottom-color')).toBe(rule);
  await input.focus();
  const focus = await style(input, 'border-bottom-color');
  expect(focus).not.toBe(rule);
  expect(await style(input, 'box-shadow')).toBe(`${focus} 0px -1px 0px 0px inset`);
  expect((await box(input)).height).toBe(40);

  // In a Form the flush field still starts at its panel's top edge, with no hidden label row above it, while an
  // outline field there keeps the form grid.
  const formPanel = await box(page.getByTestId('flush-form-panel'));
  const formInput = page.getByTestId('flush-form-input');
  expect((await box(formInput)).y - formPanel.y).toBe(1);
  expect(await style(page.locator('.cr-field', { has: formInput }), 'display')).toBe('flex');
  expect(await style(page.locator('.cr-field', { has: page.getByTestId('outline-form-input') }), 'display')).toBe('grid');
  // A required, empty flush field turns its rule red once the user has interacted with it.
  await formInput.fill('x');
  await formInput.fill('');
  await formInput.blur();
  const danger = await page.evaluate(() => {
    const probe = document.body.appendChild(document.createElement('span'));
    probe.style.color = 'var(--cr-color-danger)';
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });
  expect(await style(formInput, 'border-bottom-color')).toBe(danger);
});


test('a disabled empty collapsible TextField stays collapsed with the disabled look; with a value it stays open', async ({ page }) => {
  await open(page);
  const enabled = page.getByTestId('collapsed-enabled');
  const disabled = page.getByTestId('collapsed-disabled');
  const filled = page.getByTestId('filled-disabled');
  // Both empty fields are the sm square, with the icon centred in it.
  for (const input of [enabled, disabled]) {
    const field = await box(input);
    expect([field.width, field.height]).toEqual([32, 32]);
    const icon = await box(page.locator('.cr-input-wrap', { has: input }).locator('svg'));
    expect([icon.x - field.x, icon.y - field.y]).toEqual([8, 8]);
  }
  expect((await box(filled)).width).toBeGreaterThan(32);
  // The disabled square fades, keeps the muted icon, and has no pointer or hover fill.
  expect(await style(disabled, 'opacity')).toBe('0.5');
  expect(await style(disabled, 'cursor')).toBe('not-allowed');
  const iconColor = (input: Locator) => style(page.locator('.cr-input-wrap', { has: input }).locator('svg'), 'color');
  expect(await iconColor(disabled)).not.toBe(await iconColor(enabled));
  const rest = await style(disabled, 'background-color');
  await disabled.hover({ force: true });
  expect(await style(disabled, 'background-color')).toBe(rest);
  expect(await style(enabled, 'cursor')).toBe('pointer');
});

test('Tabs countLoading shows a count-sized placeholder in place of the count', async ({ page }) => {
  await open(page);
  const tabs = page.getByTestId('count-tabs');
  const counted = tabs.getByRole('tab', { name: 'One' });
  const loading = tabs.getByRole('tab', { name: 'Two' });
  await expect(counted).toContainText('12');
  await expect(loading).not.toContainText('12');
  const count = await box(counted.locator('span').last());
  const placeholder = loading.locator('.cr-skeleton');
  expect(await placeholder.getAttribute('aria-hidden')).toBe('true');
  const shape = await box(placeholder);
  // The placeholder is about a two-digit count's size and sits on the label's centre line.
  expect(Math.abs(shape.width - count.width)).toBeLessThanOrEqual(2);
  expect(Math.abs(shape.height - count.height)).toBeLessThanOrEqual(1);
  const label = await box(loading);
  expect(Math.abs((shape.y + shape.height / 2) - (label.y + label.height / 2))).toBeLessThanOrEqual(1);
});

test('a loading Swimlane keeps the header height with title and count placeholders and no collapse controls', async ({ page }) => {
  await open(page);
  const loaded = page.getByTestId('lane-loaded');
  const loading = page.getByTestId('lane-loading');
  const header = (lane: Locator) => lane.locator('.cr-swimlane-header');
  expect((await box(header(loading))).height).toBe((await box(header(loaded))).height);
  expect(await loading.getAttribute('aria-busy')).toBe('true');
  await expect(loading).toHaveAccessibleName('Loading lane');
  // No collapse button, even though collapsible is set, and the placeholder content shows. The loading lane keeps
  // the collapsible header's 32px row, so the header does not move once the lane loads.
  await expect(loading.getByRole('button')).toHaveCount(0);
  await expect(loaded.getByRole('button', { name: 'Collapse To do' })).toHaveCount(1);
  await expect(loading).toContainText('Placeholder');
  // The count placeholder takes the count's size and place; the title placeholder starts where the title does.
  const count = await box(loaded.locator('.cr-swimlane-count'));
  const countShape = await box(loading.locator('.cr-swimlane-count-skeleton'));
  expect([countShape.width, countShape.height]).toEqual([count.width, count.height]);
  expect(countShape.y - (await box(loading)).y).toBe(count.y - (await box(loaded)).y);
  const title = await box(loaded.locator('.cr-swimlane-title'));
  const titleShape = await box(loading.locator('.cr-swimlane-title-skeleton'));
  expect(titleShape.x - (await box(loading)).x).toBe(title.x - (await box(loaded)).x);
  expect(Math.abs((titleShape.y + titleShape.height / 2) - (title.y + title.height / 2))).toBeLessThanOrEqual(1);
  // A tag-style loading lane keeps the tag header's height. A titled loading lane keeps its title and shows only the
  // count placeholder, and no empty state while it loads.
  const tag = page.getByTestId('lane-loading-tag');
  expect((await box(header(tag))).height).toBe((await box(header(page.getByTestId('lane-loaded-tag')))).height);
  // Its title placeholder is the badge's box with no text, dot or tone, hidden from assistive technology.
  const tagShape = tag.locator('.cr-swimlane-tag-skeleton');
  expect(await tagShape.getAttribute('aria-hidden')).toBe('true');
  await expect(tagShape.locator('.cr-status-dot')).toHaveCount(0);
  expect(await style(tagShape, 'color')).toBe('rgba(0, 0, 0, 0)');
  expect((await box(tagShape)).height).toBe((await box(page.getByTestId('lane-loaded-tag').locator('.cr-swimlane-tag'))).height);
  await expect(tag).toHaveAccessibleName('Loading lane');
  const titled = page.getByTestId('lane-loading-titled');
  await expect(titled).toHaveAccessibleName('In review');
  await expect(titled.locator('.cr-swimlane-title-skeleton')).toHaveCount(0);
  await expect(titled.locator('.cr-swimlane-count-skeleton')).toHaveCount(1);
  await expect(titled.locator('.cr-swimlane-empty')).toHaveCount(0);
});
