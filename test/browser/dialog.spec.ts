import { expect, test, type Page } from '@playwright/test';

async function open(page: Page) {
  await page.goto('/test/browser/dialog-fixture.html');
  await expect(page.getByRole('heading', { name: 'Dialog fixture' })).toBeVisible();
}

async function boxes(page: Page) {
  const area = (await page.getByTestId('area').boundingBox())!;
  const dialog = (await page.getByRole('dialog', { name: 'Contained dialog' }).boundingBox())!;
  return { area, dialog };
}

test('a contained dialog covers its container and leaves the rest of the page usable', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Open contained' }).click();
  const dialog = page.getByRole('dialog', { name: 'Contained dialog' });
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate(element => element.matches(':modal'))).toBe(false);
  const { area, dialog: box } = await boxes(page);
  expect(box).toEqual(area);
  const style = await dialog.evaluate(element => { const s = getComputedStyle(element); return [s.borderTopWidth, s.borderTopLeftRadius, s.boxShadow]; });
  expect(style).toEqual(['0px', '0px', 'none']);

  await page.getByRole('button', { name: 'Count clicks' }).click();
  await expect(page.getByLabel('Clicks')).toHaveText('1');
  await expect(dialog).toBeVisible();
});

test('a contained dialog follows its container when it resizes', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Open contained' }).click();
  await page.getByRole('button', { name: 'Resize area' }).click();
  await expect.poll(async () => { const { area, dialog } = await boxes(page); return dialog.x === area.x && dialog.width === area.width; }).toBe(true);
});

test('Escape and the close button dismiss a contained dialog and return focus', async ({ page }) => {
  await open(page);
  const opener = page.getByRole('button', { name: 'Open contained' });
  const dialog = page.getByRole('dialog', { name: 'Contained dialog' });
  await opener.click();
  await dialog.getByRole('button', { name: 'Done' }).focus();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();

  await opener.click();
  await dialog.getByRole('button', { name: 'Close dialog' }).click();
  await expect(dialog).toBeHidden();
});

test('a dialog without a container stays modal', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Open modal' }).click();
  const dialog = page.getByRole('dialog', { name: 'Modal dialog' });
  expect(await dialog.evaluate(element => element.matches(':modal'))).toBe(true);
});

test('a split dialog starts at its default side width and reports finished resizes only', async ({ page }) => {
  await open(page);
  const saved = page.getByLabel('Saved width');
  const reports = page.getByLabel('Width reports');
  const openSplit = async () => {
    await page.getByRole('button', { name: 'Open split' }).click();
    return page.getByRole('dialog', { name: 'Split dialog' });
  };
  let dialog = await openSplit();
  const divider = dialog.getByRole('separator', { name: 'Resize Comments pane' });
  const pane = dialog.getByRole('complementary', { name: 'Comments' });
  const width = async () => Math.round((await pane.boundingBox())!.width);
  const body = (await dialog.locator('.cr-dialog-body').boundingBox())!;
  await expect.poll(async () => Math.abs(await width() - body.width * .38)).toBeLessThanOrEqual(1);

  // A press without movement is not a resize.
  const grip = (await divider.boundingBox())!;
  await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
  await page.mouse.down();
  await page.mouse.up();
  await expect(reports).toHaveText('0');

  const start = await width();
  await page.mouse.down();
  for (const step of [20, 40, 60, 80, 100]) await page.mouse.move(grip.x + grip.width / 2 - step, grip.y + grip.height / 2);
  await expect(reports).toHaveText('0');
  await page.mouse.up();
  await expect(reports).toHaveText('1');
  await expect.poll(width).toBe(start + 100);
  await expect(saved).toHaveText(String(start + 100));

  await divider.press('ArrowLeft');
  await expect(reports).toHaveText('2');
  await expect(saved).toHaveText(String(start + 116));
  await divider.press('End');
  await expect(reports).toHaveText('3');
  await expect(saved).toHaveText('900');
  // Already at the limit, so nothing changed.
  await divider.press('End');
  await expect(reports).toHaveText('3');

  await dialog.getByRole('button', { name: 'Close dialog' }).click();
  await expect(dialog).toBeHidden();
  dialog = await openSplit();
  await expect.poll(width).toBe(900);

  // A narrower window only fits the pane to the space left: the saved width stays.
  await page.setViewportSize({ width: 1000, height: 900 });
  await expect.poll(width).toBeLessThan(900);
  await expect(reports).toHaveText('3');
  await expect(saved).toHaveText('900');
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect.poll(width).toBe(900);
});
