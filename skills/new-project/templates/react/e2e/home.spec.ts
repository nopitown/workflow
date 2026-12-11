import { expect, test } from '@playwright/test';

test.describe('home page', () => {
  test('renders and counts clicks', async ({ page }, testInfo) => {
    // Server-rendered page: wait until the client bundle has loaded and hydrated before interacting.
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    if (process.env.PROOF) {
      await page.screenshot({ path: `proof/home-${testInfo.project.name}.png`, fullPage: true });
    }

    await page.getByRole('button', { name: 'Count' }).click();
    await expect(page.getByRole('status')).toHaveText('Clicked 1 times');
  });
});
