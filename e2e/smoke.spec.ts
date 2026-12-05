import AxeBuilder from '@axe-core/playwright';

import { expect, test } from './support/overflow';

// #568/#569 (central): the smoke test every app has. The first screen loads, the API answers,
// nothing throws in the browser, and axe finds no critical accessibility problem.
test('the first screen loads, the API is healthy, and nothing breaks in the browser', async ({
  page,
  request,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  const health = await request.get('/api/health');
  expect(health.ok()).toBe(true);

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(errors).toEqual([]);

  const { violations } = await new AxeBuilder({ page }).analyze();
  const critical = violations.filter((violation) => violation.impact === 'critical');
  expect(critical.map((violation) => violation.id)).toEqual([]);
});

// #587: the phone shows five bottom tabs and opens the other pages from a sheet; the desktop keeps the sidebar.
test('navigation follows the screen width', async ({ page }) => {
  await page.goto('/');
  const tabs = page.getByRole('navigation', { name: 'Main tabs' });
  const sidebar = page.getByRole('navigation', { name: 'Main menu' });
  const phone = (page.viewportSize()?.width ?? 1280) < 768;
  if (phone) {
    await expect(tabs.getByRole('listitem')).toHaveCount(5);
    await expect(tabs.getByRole('link', { name: 'Study log' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await tabs.getByRole('button', { name: 'More' }).click();
    await page.getByRole('dialog', { name: 'More' }).getByRole('link', { name: 'History' }).click();
    await expect(page).toHaveURL(/\/history$/);
  } else {
    await expect(tabs).toBeHidden();
    await expect(sidebar).toBeVisible();
  }
});
