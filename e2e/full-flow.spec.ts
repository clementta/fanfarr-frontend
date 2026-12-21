import { expect, type Page, test } from '@playwright/test';

// Full v1 flow against a backend wired to fake-providers (FAKES, default :8690): configure a
// library root, a Torznab indexer and qBittorrent, request an album, watch it download and
// import, then browse it in the Library. E2E_MUSIC_DIR and E2E_TORRENT_DIR must be writable
// paths the backend can reach.
const FAKES = process.env.FAKES ?? 'http://127.0.0.1:8690';
const MUSIC = process.env.E2E_MUSIC_DIR;
const TORRENTS = process.env.E2E_TORRENT_DIR;
const PASSWORD = 'hunter2hunter2';

test.skip(!MUSIC || !TORRENTS, 'set E2E_MUSIC_DIR and E2E_TORRENT_DIR');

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

async function addProvider(
  page: Page,
  section: string,
  fill: (form: ReturnType<Page['getByRole']>) => Promise<void>,
) {
  const region = page.getByRole('region', { name: section });
  await region.getByRole('button', { name: 'Add' }).click();
  const form = region.getByRole('form', { name: 'Provider settings' });
  await fill(form);
  await form.getByRole('button', { name: 'Test' }).click();
  await expect(form.getByText(/^Connected:/)).toBeVisible();
  await form.getByRole('button', { name: 'Save' }).click();
  await expect(form).toBeHidden();
}

test('configure, request, download, import, browse', async ({ page }) => {
  test.setTimeout(90_000);
  await signIn(page);
  await page.goto('/settings');

  const roots = page.getByRole('region', { name: 'Root folders' });
  await roots.getByLabel('Folder path').fill(MUSIC as string);
  await roots.getByRole('button', { name: 'Add folder' }).click();
  await expect(roots.getByText(MUSIC as string)).toBeVisible();

  await addProvider(page, 'Indexers', async (form) => {
    await form.getByLabel('Name', { exact: true }).fill('Prowlarr');
    await form.getByLabel('URL', { exact: true }).fill(`${FAKES}/torznab`);
    await form.getByLabel('API key').fill('k');
  });
  await addProvider(page, 'Download clients', async (form) => {
    await form.getByLabel('Name', { exact: true }).fill('qBittorrent');
    await form.getByLabel('URL', { exact: true }).fill(`${FAKES}/qbittorrent`);
    await form.getByLabel('Username').fill('admin');
    await form.getByLabel('Password').fill('secret');
    await form.getByLabel('Save path').fill(TORRENTS as string);
  });

  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Search' })
    .click();
  await page.getByPlaceholder('Artist, album or track').fill('fixtures');
  await page.getByRole('button', { name: 'Search' }).click();
  const albums = page.getByRole('region', { name: 'Albums' });
  await albums.getByRole('button', { name: 'Request Test Pressing' }).click();
  await albums.getByRole('link', { name: 'Requested' }).click();
  // Every track ends up imported (badges update live over SSE).
  const tracks = page.getByRole('region', { name: 'Tracks' });
  await expect(tracks.getByText('Imported', { exact: true })).toHaveCount(3, { timeout: 60_000 });

  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Library' })
    .click();
  await page.getByRole('link', { name: /Test Pressing/ }).click();
  await expect(
    page.getByText(/FLAC · .* · The Fixtures\/Test Pressing \(2020\)\/01 - Opening Groove\.flac/),
  ).toBeVisible();
});
