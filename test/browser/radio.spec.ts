import { expect, test, type Locator, type Page } from '@playwright/test';

async function open(page: Page) {
  await page.goto('/test/browser/radio-fixture.html');
  await expect(page.getByRole('heading', { name: 'Radio fixture' })).toBeVisible();
}
const box = async (locator: Locator) => (await locator.boundingBox())!;
// The label's first line box: the text starts at its top and each line is line-height tall.
const firstLine = (label: Locator) => label.evaluate(element => {
  const text = element.querySelector('span')!;
  return { top: text.getBoundingClientRect().top, height: parseFloat(getComputedStyle(text).lineHeight) };
});

test('the circle keeps 16px beside a long hint, even in a flex row', async ({ page }) => {
  await open(page);
  for (const id of ['narrow', 'flex-row']) {
    for (const radio of await page.getByTestId(id).getByRole('radio').all()) {
      const { width, height } = await box(radio);
      expect([width, height], id).toEqual([16, 16]);
    }
  }
});

test('the circle sits on the label’s first line, however far the hint wraps', async ({ page }) => {
  await open(page);
  const label = page.getByTestId('narrow').locator('.cr-radio').nth(1);
  const hint = label.locator('small');
  expect((await box(hint)).height).toBeGreaterThan(40);
  const circle = await box(label.getByRole('radio'));
  const line = await firstLine(label);
  expect(circle.y + circle.height / 2).toBeCloseTo(line.top + line.height / 2, 0);
  // 10px from the circle to the text, as Checkbox.
  expect(Math.round((await box(hint)).x - (circle.x + circle.width))).toBe(10);
});

test('a single-line radio lines up with a single-line checkbox', async ({ page }) => {
  await open(page);
  const single = page.getByTestId('single');
  const checkbox = single.locator('.cr-checkbox');
  const radio = single.locator('.cr-radio');
  expect((await box(radio)).height).toBe((await box(checkbox)).height);
  const checkboxBox = await box(checkbox.getByRole('checkbox'));
  const radioBox = await box(radio.getByRole('radio'));
  expect(radioBox.y).toBeCloseTo(checkboxBox.y, 1);
  expect((await firstLine(radio)).top).toBeCloseTo((await firstLine(checkbox)).top, 1);
});

test('hidden labels, disabled radios and keyboard choice', async ({ page }) => {
  await open(page);
  const hidden = page.getByRole('radio', { name: 'Hidden label radio' });
  expect(await box(hidden)).toMatchObject({ width: 16, height: 16 });
  expect((await box(page.getByTestId('states').locator('.cr-radio').first())).width).toBe(16);
  expect(await page.getByTestId('states').locator('.cr-radio').nth(1).evaluate(element => getComputedStyle(element).opacity)).toBe('0.5');
  const group = page.getByRole('group', { name: 'Card for this change' });
  const first = group.getByRole('radio', { name: 'Create a new card' });
  const second = group.getByRole('radio', { name: "Add to the card's plan" });
  // The label alone names each radio and the hint describes it, so the hint is not read twice.
  await expect(second).toHaveAccessibleName("Add to the card's plan");
  await expect(second).toHaveAccessibleDescription(/^Nothing on this card is implemented yet/);
  await expect(page.getByRole('radio', { name: 'Hidden label radio', exact: true })).toHaveCount(1);
  await page.getByText('Create a new card').click();
  await expect(first).toBeChecked();
  await page.keyboard.press('ArrowDown');
  await expect(second).toBeChecked();
  await expect(first).not.toBeChecked();
});
