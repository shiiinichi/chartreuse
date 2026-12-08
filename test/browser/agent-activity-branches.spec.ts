import { expect, test, type Locator, type Page } from '@playwright/test';

async function open(page: Page) {
  await page.goto('/test/browser/agent-activity-branches-fixture.html');
  await expect(page.getByRole('heading', { name: 'Activity branches fixture' })).toBeVisible();
}
const box = async (locator: Locator) => (await locator.boundingBox())!;
const pseudo = (locator: Locator) => locator.evaluate(element => { const r = element.getBoundingClientRect(); const s = getComputedStyle(element, '::before'); return { left: r.left + parseFloat(s.left), top: r.top + parseFloat(s.top), height: parseFloat(s.height), width: parseFloat(s.width), content: s.content }; });

for (const id of ['padded', 'flush']) {
  test(`branches continue the ${id} parent's line and turn into each heading`, async ({ page }) => {
    await open(page);
    const tree = page.getByTestId(id);
    // The parent's line sits 7px past where its heading's content starts, under a 16px icon's middle.
    const parentSummary = tree.locator(':scope > .cr-agent-activity > .cr-agent-activity-summary');
    const parentStart = await parentSummary.evaluate(element => element.getBoundingClientRect().left + parseFloat(getComputedStyle(element).paddingLeft));
    const parentLine = await tree.locator(':scope > .cr-agent-activity > .cr-agent-activity-content').evaluate(element => element.getBoundingClientRect().left);
    expect(Math.round(parentLine - parentStart)).toBe(7);
    const branches = tree.getByRole('group', { name: 'Sub-agents of Coordinator' });
    const children = branches.locator(':scope > div');
    const first = await pseudo(children.nth(0));
    expect(first.content).toBe('""');
    expect(Math.round(first.left)).toBe(Math.round(parentLine));
    expect(await children.nth(1).evaluate(element => getComputedStyle(element, '::before').content)).toBe('none');
    for (const index of [0, 1]) {
      const summary = children.nth(index).locator('.cr-agent-activity-summary');
      expect(await summary.evaluate(element => getComputedStyle(element).paddingLeft)).toBe('8px');
      const l = await pseudo(summary);
      const summaryBox = await box(summary);
      expect(Math.round(l.left)).toBe(Math.round(parentLine));
      expect(Math.round(l.top)).toBe(Math.round(summaryBox.y));
      expect(l.height).toBeCloseTo(summaryBox.height / 2, 0);
      // The L stops 4px before the heading's content.
      expect(Math.round(summaryBox.x + 8 - (l.left + l.width))).toBe(4);
    }
  });
}

test('the flush tree moves its heading, line, and branches in by 8px', async ({ page }) => {
  await open(page);
  const left = async (id: string, selector: string) => (await box(page.getByTestId(id).locator(selector).first())).x;
  expect(await left('padded', ':scope > .cr-agent-activity > .cr-agent-activity-summary .cr-agent-activity-heading') - await left('flush', ':scope > .cr-agent-activity > .cr-agent-activity-summary .cr-agent-activity-heading')).toBe(8);
  expect(await left('padded', '.cr-agent-activity-branches') - await left('flush', '.cr-agent-activity-branches')).toBe(8);
  // Child headings keep their 8px inset in both trees, so they move with their branch.
  expect(await left('padded', '.cr-agent-activity-branches .cr-agent-activity-heading') - await left('flush', '.cr-agent-activity-branches .cr-agent-activity-heading')).toBe(8);
});
