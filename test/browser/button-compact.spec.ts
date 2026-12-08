import { expect, test, type Page } from '@playwright/test';

const fixture = '/test/browser/button-compact-fixture.html';

async function open(page: Page) {
  await page.goto(fixture);
  await expect(page.getByRole('heading', { name: 'Compact button fixture' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

/** The button's box and the insets of its first and last icons from its outer edge, in CSS pixels. */
const measure = (page: Page, id: string) => page.getByTestId(id).evaluate(button => {
  const box = button.getBoundingClientRect();
  const icons = button.querySelectorAll('svg');
  const first = icons[0]?.getBoundingClientRect();
  const last = icons[icons.length - 1]?.getBoundingClientRect();
  const style = getComputedStyle(button);
  return {
    width: box.width, height: box.height,
    paddingStart: parseFloat(style.paddingInlineStart), paddingEnd: parseFloat(style.paddingInlineEnd),
    iconStart: first && first.left - box.left, iconEnd: last && box.right - last.right,
    iconTop: first && first.top - box.top, iconBottom: first && box.bottom - first.bottom,
  };
});

const padding = { sm: [12, 8], md: [16, 12], lg: [20, 16] } as const;

for (const size of ['sm', 'md', 'lg'] as const) {
  test(`compact trims 4px a side at ${size} and keeps the height`, async ({ page }) => {
    await open(page);
    const [standard, trimmed] = padding[size];
    const base = await measure(page, `default-${size}`);
    const compact = await measure(page, `compact-${size}`);
    expect(base.paddingStart).toBe(standard);
    expect(base.paddingEnd).toBe(standard);
    expect(compact.paddingStart).toBe(trimmed);
    expect(compact.paddingEnd).toBe(trimmed);
    expect(compact.height).toBe(base.height);
    expect(base.width - compact.width).toBeCloseTo(8, 1);
    // The 1px border plus the padding puts the icon this far from the outer edge.
    expect(compact.iconStart).toBeCloseTo(trimmed + 1, 1);
    expect(compact.iconTop).toBeCloseTo(compact.iconBottom!, 1);

    const select = await measure(page, `select-default-${size}`);
    const compactSelect = await measure(page, `select-compact-${size}`);
    expect(compactSelect.height).toBe(select.height);
    expect(compactSelect.iconStart).toBeCloseTo(trimmed + 1, 1);
    expect(compactSelect.iconEnd).toBeCloseTo(trimmed + 1, 1);
    expect(select.iconStart).toBeCloseTo(standard + 1, 1);
    expect(select.iconEnd).toBeCloseTo(standard + 1, 1);
  });
}

test('compact insets hold at rest, on hover, while pressed, with keyboard focus, and disabled', async ({ page }) => {
  await open(page);
  const expected = { paddingStart: 8, paddingEnd: 8, iconStart: 9, height: 32 };
  const check = async (id: string) => {
    const box = await measure(page, id);
    expect(box.paddingStart).toBe(expected.paddingStart);
    expect(box.paddingEnd).toBe(expected.paddingEnd);
    expect(box.iconStart).toBeCloseTo(expected.iconStart, 1);
    expect(box.height).toBe(expected.height);
  };
  const button = page.getByTestId('compact-sm');
  await check('compact-sm');
  await button.hover();
  await check('compact-sm');
  await page.mouse.down();
  await check('compact-sm');
  await page.mouse.up();
  await page.mouse.move(0, 0);
  await page.getByTestId('default-sm').focus();
  await page.keyboard.press('Tab');
  await expect(button).toBeFocused();
  await check('compact-sm');
  await check('compact-disabled');

  const trigger = page.getByTestId('select-compact-sm');
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  const expanded = await measure(page, 'select-compact-sm');
  expect(expanded.iconStart).toBeCloseTo(9, 1);
  expect(expanded.iconEnd).toBeCloseTo(9, 1);
});

test('icon buttons stay square and link buttons keep no padding', async ({ page }) => {
  await open(page);
  const icon = await measure(page, 'icon-compact');
  expect(icon.width).toBe(32);
  expect(icon.height).toBe(32);
  expect(icon.paddingStart).toBe(6);
  const link = await measure(page, 'link-compact');
  expect(link.paddingStart).toBe(0);
  expect(link.paddingEnd).toBe(0);
});
