import { expect, test } from '@playwright/test';

test('a Mermaid block draws a diagram and can show its code', async ({ page }) => {
  await page.goto('/test/browser/markdown-diagram-fixture.html');
  const flowchart = page.getByTestId('flowchart');
  const diagram = flowchart.getByRole('region', { name: 'mermaid diagram' });
  await expect(diagram.locator('svg')).toBeVisible();
  await expect(diagram).toContainText('FastAPI backend');
  await expect(flowchart.getByRole('region', { name: 'mermaid code block' })).toHaveCount(0);

  await flowchart.getByRole('button', { name: 'Show mermaid code' }).click();
  await expect(flowchart.getByRole('region', { name: 'mermaid code block' })).toContainText('flowchart TD');
  await flowchart.getByRole('button', { name: 'Show mermaid diagram' }).click();
  await expect(diagram.locator('svg')).toBeVisible();
  await expect(flowchart.getByRole('button', { name: 'Copy mermaid code' })).toBeVisible();
});

test('Mermaid source that does not parse stays a code block and leaves nothing behind', async ({ page }) => {
  await page.goto('/test/browser/markdown-diagram-fixture.html');
  await expect(page.getByTestId('sequence').getByRole('region', { name: 'mermaid diagram' }).locator('svg')).toBeVisible();
  const invalid = page.getByTestId('invalid');
  await expect(invalid.getByRole('region', { name: 'mermaid code block' })).toBeVisible();
  await expect(invalid.getByRole('button', { name: 'Show mermaid code' })).toHaveCount(0);
  await expect(page.locator('body > :not(#root, script)')).toHaveCount(0);
});

test('a wide diagram keeps its size and scrolls sideways', async ({ page }) => {
  await page.goto('/test/browser/markdown-diagram-fixture.html');
  const diagram = page.getByTestId('wide').getByRole('region', { name: 'mermaid diagram' });
  await expect(diagram.locator('svg')).toBeVisible();
  expect(await diagram.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
});

test('Expand shows the diagram alone in a modal dialog that fills the page', async ({ page }) => {
  await page.goto('/test/browser/markdown-diagram-fixture.html');
  const flowchart = page.getByTestId('flowchart');
  await expect(flowchart.getByRole('region', { name: 'mermaid diagram' }).locator('svg')).toBeVisible();
  await expect(page.getByTestId('invalid').getByRole('button', { name: 'Expand mermaid diagram' })).toHaveCount(0);
  const expand = flowchart.getByRole('button', { name: 'Expand mermaid diagram' });
  await expand.click();

  const dialog = page.getByRole('dialog', { name: 'Mermaid diagram' });
  await expect(dialog).toBeVisible();
  const full = dialog.getByRole('region', { name: 'mermaid diagram' });
  await expect(full).toContainText('FastAPI backend');
  expect(await dialog.evaluate(el => el.matches(':modal') && getComputedStyle(el, '::backdrop').backdropFilter)).toBe('blur(3px)');
  expect(await dialog.boundingBox()).toMatchObject({ x: 24, y: 24, width: 1280 - 48, height: 900 - 48 });

  // The drawing grows to fill the panel along one side and fits within it along the other.
  const fit = await full.evaluate(panel => {
    const svg = panel.querySelector('svg')!;
    const style = getComputedStyle(panel);
    const width = panel.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height = panel.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    const scale = svg.getScreenCTM()!.a;
    const box = svg.viewBox.baseVal;
    return { scale, widthGap: width - box.width * scale, heightGap: height - box.height * scale };
  });
  expect(fit.scale).toBeGreaterThan(1);
  expect(Math.min(fit.widthGap, fit.heightGap)).toBeCloseTo(0, 0);
  expect(Math.max(fit.widthGap, fit.heightGap)).toBeGreaterThanOrEqual(-1);
  // The copy keeps its own IDs, so both drawings keep their styles and arrowheads.
  expect(await page.evaluate(() => {
    const ids = Array.from(document.querySelectorAll('[id]'), el => el.id);
    return ids.length - new Set(ids).size;
  })).toBe(0);

  await full.click();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(expand).toBeFocused();
  await expect(page.locator('body > :not(#root, script)')).toHaveCount(0);
  expect(await page.evaluate(() => document.body.dataset.leakedEvents)).toBeUndefined();

  await expand.click();
  await page.getByRole('dialog', { name: 'Mermaid diagram' }).getByRole('button', { name: 'Close dialog' }).click();
  await expect(dialog).toHaveCount(0);
});

test('the expanded diagram zooms with its buttons, keys and Ctrl+wheel, and pans by dragging', async ({ page }) => {
  await page.goto('/test/browser/markdown-diagram-fixture.html');
  const flowchart = page.getByTestId('flowchart');
  await expect(flowchart.getByRole('region', { name: 'mermaid diagram' }).locator('svg')).toBeVisible();
  await flowchart.getByRole('button', { name: 'Expand mermaid diagram' }).click();
  const dialog = page.getByRole('dialog', { name: 'Mermaid diagram' });
  const full = dialog.getByRole('region', { name: 'mermaid diagram' });
  const zoomIn = dialog.getByRole('button', { name: 'Zoom in' });
  const zoomOut = dialog.getByRole('button', { name: 'Zoom out' });
  const fitButton = dialog.getByRole('button', { name: 'Fit diagram' });
  const level = dialog.getByRole('status');
  const state = () => full.evaluate(panel => ({
    scale: panel.querySelector('svg')!.getScreenCTM()!.a,
    left: panel.scrollLeft,
    top: panel.scrollTop,
    overflows: panel.scrollWidth > panel.clientWidth || panel.scrollHeight > panel.clientHeight,
  }));
  // The drawing point under a screen point, in the diagram's own units.
  const pointAt = (x: number, y: number) => full.evaluate((panel, [px, py]) => {
    const matrix = panel.querySelector('svg')!.getScreenCTM()!.inverse();
    return [matrix.a * px + matrix.e, matrix.d * py + matrix.f];
  }, [x, y]);

  const fit = await state();
  await expect(level).toHaveText(`Zoom ${Math.round(fit.scale * 100)}%`);
  expect(fit.overflows).toBe(false);
  await expect(zoomOut).toHaveAttribute('aria-disabled', 'true');
  await expect(fitButton).toHaveAttribute('aria-disabled', 'true');

  // The buttons step through whole levels and keep the middle of the panel in place. The first step is the
  // next level above fit, which depends on the size Mermaid draws.
  const [first, second, ...rest] = [1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4].filter(zoom => zoom > fit.scale * 1.05);
  await zoomIn.click();
  await expect(level).toHaveText(`Zoom ${Math.round(first * 100)}%`);
  await zoomIn.click();
  await expect(level).toHaveText(`Zoom ${Math.round(second * 100)}%`);
  expect((await state()).scale).toBeCloseTo(second, 3);
  await expect(zoomOut).not.toHaveAttribute('aria-disabled');
  await zoomOut.click();
  await expect(level).toHaveText(`Zoom ${Math.round(first * 100)}%`);

  // Keys zoom the focused diagram: + and - step, 0 fits.
  await full.focus();
  for (const zoom of [second, ...rest]) {
    await page.keyboard.press('+');
    await expect(level).toHaveText(`Zoom ${Math.round(zoom * 100)}%`);
  }
  await expect(level).toHaveText('Zoom 400%');
  expect((await state()).overflows).toBe(true);

  // Ctrl+wheel zooms about the pointer: the point under it stays under it once the drawing outgrows the panel.
  const box = (await full.boundingBox())!;
  const x = box.x + box.width * .4;
  const y = box.y + box.height * .6;
  const before = await pointAt(x, y);
  await page.mouse.move(x, y);
  await page.keyboard.down('Control');
  await page.mouse.wheel(0, -25);
  await page.mouse.wheel(0, -25);
  await page.keyboard.up('Control');
  await expect(level).toHaveText('Zoom 800%');
  const after = await pointAt(x, y);
  expect(after[0]).toBeCloseTo(before[0], 0);
  expect(after[1]).toBeCloseTo(before[1], 0);
  await expect(zoomIn).toHaveAttribute('aria-disabled', 'true');

  // Dragging pans by the distance moved.
  const start = await state();
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 120, y - 80, { steps: 4 });
  expect(await full.evaluate(panel => getComputedStyle(panel).cursor)).toBe('grabbing');
  await page.mouse.up();
  const panned = await state();
  expect(panned.left - start.left).toBeCloseTo(120, 0);
  expect(panned.top - start.top).toBeCloseTo(80, 0);
  expect(await full.evaluate(panel => getComputedStyle(panel).cursor)).toBe('grab');

  // At a limit the button stays focusable and does nothing.
  await zoomIn.focus();
  await page.keyboard.press('Enter');
  await expect(level).toHaveText('Zoom 800%');
  await expect(zoomIn).toBeFocused();

  await fitButton.click();
  await expect(level).toHaveText(`Zoom ${Math.round(fit.scale * 100)}%`);
  expect(await state()).toMatchObject({ left: 0, top: 0, overflows: false });
  await full.focus();
  await page.keyboard.press('+');
  await page.keyboard.press('0');
  await expect(level).toHaveText(`Zoom ${Math.round(fit.scale * 100)}%`);

  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  expect(await page.evaluate(() => document.body.dataset.leakedEvents)).toBeUndefined();
});
