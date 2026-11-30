import { expect, test } from '@playwright/test';
test('landing and project dashboard are reachable', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Design databases/i })).toBeVisible();
  await page.getByRole('link', { name: /Start designing/i }).click();
  await expect(page.getByRole('heading', { name: 'Your database projects' })).toBeVisible();
  await page.getByRole('button', { name: /New project/i }).click();
  await page.getByLabel('Project name').fill('E2E schema');
  await page.locator('form').getByRole('button', { name: 'Create project' }).click();
  await expect(page.locator('.project-name')).toHaveValue('E2E schema');
});
