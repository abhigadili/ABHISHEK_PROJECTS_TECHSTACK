import { test, expect } from '../fixtures/base.fixture';
import { APP, LOGO, TOP_LEVEL_NAV_ITEMS } from '../utils/constants';

test.describe('App Shell', () => {
  test.beforeEach(async ({ appPage }) => {
    await appPage.gotoHome();
  });

  test('page title is correct', async ({ appPage }) => {
    await expect(await appPage.getTitle()).toBe(APP.TITLE);
  });

  test('RCX logo is present in sidebar', async ({ appPage }) => {
    // The full logo image is rendered inside a CSS-animated container that
    // Playwright may consider "hidden" due to transforms/overflow.
    // Assert the element is attached to the DOM and has the expected alt text.
    const logo = appPage.getFullLogo();
    await expect(logo).toBeAttached();
    await expect(logo).toHaveAttribute('alt', LOGO.FULL_ALT);
  });

  test('sidebar nav contains all top-level items', async ({ appPage }) => {
    await expect(appPage.sidebarNav).toBeVisible();

    for (const label of TOP_LEVEL_NAV_ITEMS) {
      await expect(appPage.getNavItemByLabel(label)).toBeVisible();
    }
  });

  test('search input is visible in sidebar', async ({ appPage }) => {
    const searchInput = appPage.sidebar.getByPlaceholder(/search/i);
    await expect(searchInput).toBeVisible();
  });

  test('theme section is visible in sidebar', async ({ appPage }) => {
    const themeLabel = appPage.sidebar.getByText('Theme', { exact: true });
    await expect(themeLabel).toBeVisible();
  });

  test('clicking a nav item navigates to the correct URL', async ({ appPage, page }) => {
    const navItem = appPage.getNavItemByLabel('Changelog');
    await navItem.click();

    await expect(page).toHaveURL(/\/docs\/changelog/);
  });

  test('root "/" redirects to introduction page', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL(new RegExp(APP.HOME_PATH));
  });
});
