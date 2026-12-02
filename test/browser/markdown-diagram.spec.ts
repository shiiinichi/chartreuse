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
