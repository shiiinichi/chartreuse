import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const fixture = '/test/browser/chip-fixture.html';

async function open(page: Page) {
  await page.goto(fixture);
  await expect(page.getByRole('heading', { name: 'Chip fixture' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

/** Outer-edge insets of the chip's parts, in CSS pixels, plus the surfaces that show hover. */
async function measure(page: Page, id: string) {
  return page.getByTestId(id).evaluate(chip => {
    const box = chip.getBoundingClientRect();
    const part = (selector: string) => chip.querySelector(selector)?.getBoundingClientRect();
    const inset = (rect?: DOMRect) => rect && {
      width: rect.width, height: rect.height,
      top: rect.top - box.top, bottom: box.bottom - rect.bottom, start: rect.left - box.left, end: box.right - rect.right,
    };
    const remove = chip.querySelector('.cr-chip-remove');
    return {
      width: box.width, height: box.height,
      icon: inset(part('.cr-chip-icon')),
      remove: inset(remove?.getBoundingClientRect()),
      chipBackground: getComputedStyle(chip).backgroundColor,
      removeBackground: remove ? getComputedStyle(remove).backgroundColor : undefined,
      removeRadius: remove ? getComputedStyle(remove).borderTopLeftRadius : undefined,
      chipRadius: getComputedStyle(chip).borderTopLeftRadius,
    };
  });
}

/** Backgrounds transition for --cr-duration-fast, so poll until they settle. */
const background = (page: Page, id: string, part: 'chipBackground' | 'removeBackground' = 'chipBackground') =>
  expect.poll(async () => (await measure(page, id))[part], { timeout: 2000 });

const tokens = (page: Page) => page.evaluate(() => {
  const probe = document.createElement('span');
  document.body.append(probe);
  const read = (name: string) => { probe.style.backgroundColor = `var(${name})`; return getComputedStyle(probe).backgroundColor; };
  const values = { surface: read('--cr-color-surface'), subtle: read('--cr-color-subtle') };
  probe.remove();
  return values;
});

test('every chip form is as tall as the other sm controls', async ({ page }) => {
  await open(page);
  const button = (await page.getByRole('button', { name: 'Small button' }).boundingBox())!;
  const iconButton = (await page.getByRole('button', { name: 'Add reference' }).boundingBox())!;
  const field = (await page.getByRole('textbox', { name: 'Small field' }).boundingBox())!;
  expect([button.height, iconButton.height, field.height]).toEqual([32, 32, 32]);
  for (const id of ['size-chip', 'static', 'removable', 'clickable', 'both', 'link', 'disabled', 'plain', 'long']) {
    expect((await measure(page, id)).height, id).toBe(32);
  }
  const row = await page.getByTestId('sizes').evaluate(element => [...element.children].map(child => child.getBoundingClientRect().top));
  expect(new Set(row).size, 'the chip lines up with the sm controls').toBe(1);
});

test('the leading icon and the remove button sit at equal insets on every side', async ({ page }) => {
  await open(page);
  for (const id of ['static', 'removable', 'clickable', 'both']) {
    const { icon } = await measure(page, id);
    // 1px border + 8px padding at the start; (32 - 14) / 2 above and below.
    expect(icon, id).toMatchObject({ width: 14, height: 14, start: 9, top: 9, bottom: 9 });
  }
  for (const id of ['removable', 'both', 'disabled', 'long']) {
    const { remove, chipRadius, removeRadius } = await measure(page, id);
    expect(remove, id).toMatchObject({ width: 24, height: 24, top: 4, bottom: 4, end: 4 });
    expect(parseFloat(removeRadius!), `${id}: the remove radius nests inside the chip radius`).toBe(parseFloat(chipRadius) - 4);
  }
});

test('the remove button keeps its insets at rest, on hover, pressed, focused, and disabled', async ({ page }) => {
  await open(page);
  const { surface, subtle } = await tokens(page);
  const remove = page.getByRole('button', { name: 'Remove src/adk_orchestrator/models.py, lines 117–127 from message' });
  const expected = { width: 24, height: 24, top: 4, bottom: 4, end: 4 };

  const rest = await measure(page, 'both');
  expect(rest.remove).toMatchObject(expected);
  expect(rest.chipBackground).toBe(surface);

  await remove.hover();
  await background(page, 'both', 'removeBackground').toBe(subtle);
  await background(page, 'both').toBe(surface);
  expect((await measure(page, 'both')).remove, 'hover').toMatchObject(expected);

  await page.mouse.down();
  const pressed = await measure(page, 'both');
  expect(pressed.remove, 'pressed').toMatchObject(expected);
  expect(pressed.height).toBe(32);
  await page.mouse.move(0, 0);
  await page.mouse.up();

  await page.getByRole('button', { name: 'models.py:117–127', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(remove).toBeFocused();
  expect(await remove.evaluate(element => element.matches(':focus-visible'))).toBe(true);
  expect((await measure(page, 'both')).remove, 'focus-visible').toMatchObject(expected);

  expect((await measure(page, 'disabled')).remove, 'disabled').toMatchObject(expected);
});

test('hovering or pressing a clickable body shades the whole chip without moving it', async ({ page }) => {
  await open(page);
  const { surface, subtle } = await tokens(page);
  for (const [id, name] of [['clickable', 'Open plugins/copilot'], ['both', 'models.py:117–127']] as const) {
    const before = await page.getByTestId(id).boundingBox();
    await page.getByRole('button', { name }).hover();
    await background(page, id).toBe(subtle);
    expect((await measure(page, id)).remove, `${id} hover keeps the remove insets`).toEqual(id === 'both' ? expect.objectContaining({ top: 4, bottom: 4, end: 4 }) : undefined);
    await page.mouse.down();
    await background(page, id).toBe(subtle);
    expect(await page.getByTestId(id).boundingBox(), `${id} does not move when pressed`).toEqual(before);
    await page.mouse.up();
  }
  await page.getByTestId('static').hover();
  await page.waitForTimeout(300);
  expect((await measure(page, 'static')).chipBackground, 'a static chip has no hover').toBe(surface);
  await page.getByTestId('disabled').locator('.cr-chip-body').hover({ force: true });
  await page.waitForTimeout(300);
  expect((await measure(page, 'disabled')).chipBackground, 'a disabled chip has no hover').toBe(surface);
  await expect(page.getByTestId('status')).toHaveText('Opened models.py');
});

test('a link chip has no text decoration, even on hover', async ({ page }) => {
  await open(page);
  const link = page.getByRole('link', { name: 'ChipGroup reference' });
  const decoration = () => link.evaluate(element => [element, ...element.querySelectorAll('*')].map(node => getComputedStyle(node).textDecorationLine));
  expect(new Set(await decoration())).toEqual(new Set(['none']));
  await link.hover();
  expect(new Set(await decoration())).toEqual(new Set(['none']));
});

test('the body and the remove button are separate Tab stops, and keyboard activation works', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Open plugins/copilot' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'models.py:117–127', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('status')).toHaveText('Opened models.py');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Remove src/adk_orchestrator/models.py, lines 117–127 from message' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('both')).toHaveCount(0);
  // Disabled chips are skipped.
  expect(await page.getByTestId('disabled').locator('button').evaluateAll(buttons => buttons.map(button => (button as HTMLButtonElement).disabled))).toEqual([true, true]);
});

test('a long label truncates while the detail keeps its width', async ({ page }) => {
  await open(page);
  const chip = page.getByTestId('long');
  const label = await chip.locator('.cr-chip-label').evaluate(element => ({ scroll: element.scrollWidth, client: element.clientWidth, overflow: getComputedStyle(element).textOverflow }));
  expect(label.scroll).toBeGreaterThan(label.client);
  expect(label.overflow).toBe('ellipsis');
  const detail = await chip.locator('.cr-chip-detail').evaluate(element => ({ scroll: element.scrollWidth, client: element.clientWidth, text: element.textContent }));
  expect(detail).toMatchObject({ text: ':1204–1288' });
  expect(detail.scroll).toBe(detail.client);
  expect((await measure(page, 'long')).width).toBeLessThanOrEqual(240);
  await expect(chip.locator('.cr-chip-body')).toHaveAttribute('title', 'src/adk_orchestrator/integrations/vscode/selection_bridge.py:1204–1288');
});

for (const scheme of ['light', 'dark'] as const) {
  test(`uses the theme surface and has no axe violations in ${scheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page);
    const { surface } = await tokens(page);
    expect((await measure(page, 'static')).chipBackground).toBe(surface);
    expect(surface).toBe(scheme === 'light' ? 'rgb(255, 253, 248)' : 'rgb(28, 48, 42)');
    const results = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}
