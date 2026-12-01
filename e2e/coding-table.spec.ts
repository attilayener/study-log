import { expect, type Page, test } from '@playwright/test';

// #555: a problem's status is set from its table row with one tap on a phone, and the screen does
// not scroll sideways at 390x844.
const key = 'zz-e2e-quick';
const title = 'E2E quick problem';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

async function removeProblem(page: Page) {
  const list = await page.request.get(`/api/coding/problems?q=${key}`);
  const { problems } = (await list.json()) as { problems: { id: number }[] };
  for (const problem of problems) await page.request.delete(`/api/coding/problems/${problem.id}`);
}

test('a status set on a table row is saved as an attempt', async ({ page }) => {
  await removeProblem(page);
  const made = await page.request.post('/api/coding/problems', {
    data: { site: 'other', problemKey: key, title },
  });
  expect(made.status()).toBe(201);
  try {
    await page.goto('/coding');
    const row = page.getByRole('row', { name: new RegExp(title) });
    await row.getByRole('button', { name: `Solved alone: ${title}` }).tap();
    await expect(page.getByRole('status').filter({ hasText: `${title}: Solved` })).toBeVisible();
    await expect(row.getByRole('button', { name: `Solved alone: ${title}` })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    const detail = await page.request.get(`/api/coding/problems?q=${key}`);
    const { problems } = (await detail.json()) as { problems: { attemptCount: number }[] };
    expect(problems[0]?.attemptCount).toBe(1);
  } finally {
    await removeProblem(page);
  }
});
