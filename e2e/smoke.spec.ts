import { expect, type Page, test } from '@playwright/test';

// Runs against a fresh backend configured with FANFARR_MUSICBRAINZ_URL pointing at
// fake-providers, so the catalog is the fictional "The Fixtures".
test.describe.configure({ mode: 'serial' });

const PASSWORD = 'hunter2hunter2';

async function signIn(page: Page) {
  await page.goto('/');
  const setup = page.getByRole('button', { name: 'Create account' });
  const login = page.getByRole('button', { name: 'Sign in' });
  await expect(setup.or(login)).toBeVisible();
  if (await setup.isVisible()) {
    await page.getByLabel('Password').fill(PASSWORD);
    await setup.click();
  } else {
    await page.getByLabel('Username').fill('admin');
    await page.getByLabel('Password').fill(PASSWORD);
    await login.click();
  }
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
}

test('navigates between main pages', async ({ page }) => {
  await signIn(page);
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Library' })
    .click();
  await expect(page).toHaveURL(/\/library$/);
  await expect(page.getByRole('heading', { name: 'Library' })).toBeVisible();
});

test('search, request an album, open the request', async ({ page }) => {
  await signIn(page);
  await page.getByPlaceholder('Artist, album or track').fill('fixtures');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page).toHaveURL(/q=fixtures/);

  const albums = page.getByRole('region', { name: 'Albums' });
  await expect(albums.getByText('Test Pressing')).toBeVisible();
  const request = albums.getByRole('button', { name: 'Request Test Pressing' });
  const requested = albums.getByRole('link', { name: 'Requested' });
  await expect(request.or(requested)).toBeVisible();
  // Another spec may already have requested it on this shared backend.
  if (await request.isVisible()) await request.click();
  await requested.click();

  await expect(page.getByRole('heading', { name: 'Test Pressing' })).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Tracks' }).getByText('Opening Groove'),
  ).toBeVisible();
  await expect(page.getByLabel('Edition')).toBeEnabled();
});

test('system page shows the backend status', async ({ page }) => {
  await signIn(page);
  await page.goto('/system');
  await expect(page.getByText('sqlite')).toBeVisible();
});
