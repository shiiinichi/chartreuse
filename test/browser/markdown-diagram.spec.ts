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
