import { expect, test } from '@playwright/test';

test('navigates between main pages', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Search' })).toBeVisible();

  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Library' })
    .click();
  await expect(page).toHaveURL(/\/library$/);
  await expect(page.getByRole('heading', { name: 'Library' })).toBeVisible();
});

test('search keeps the query in the URL', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('Artist, album or track').fill('OK Computer');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page).toHaveURL(/q=OK\+Computer|q=OK%20Computer/);
});

test('system page shows the backend status', async ({ page }) => {
  await page.goto('/system');
  await expect(page.getByText('sqlite')).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});
