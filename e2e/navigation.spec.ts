import { expect, test } from '@playwright/test';
import { isMobile, openPage } from './helpers';

test.describe('navigation', () => {
  test('desktop: mega-menu lists specialities from content', async ({ page }) => {
    test.skip(isMobile(page), 'desktop menu only');
    await openPage(page, '/');
    await page.getByRole('button', { name: 'Specialities' }).click();
    const panel = page.locator('.nav__panel.is-open');
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('link', { name: 'Cardiology & Cardiac Surgery' })).toBeVisible();
    await panel.getByRole('link', { name: 'Cardiology & Cardiac Surgery' }).click();
    await expect(page).toHaveURL(/\/specialities\/cardiology$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Cardiology & Cardiac Surgery',
    );
  });

  test('mobile: drawer menu and quick-action bar', async ({ page }) => {
    test.skip(!isMobile(page), 'mobile layout only');
    await openPage(page, '/');
    await expect(page.getByRole('navigation', { name: 'Quick actions' })).toBeVisible();
    await page.getByRole('button', { name: 'Open menu' }).click();
    const drawer = page.getByRole('dialog', { name: 'Site menu' });
    await expect(drawer).toBeVisible();
    await drawer.getByRole('link', { name: 'Doctors', exact: true }).click();
    await expect(page).toHaveURL(/\/doctors$/);
    await expect(drawer).toBeHidden();
  });

  test('site search finds a doctor by expertise and opens the profile', async ({ page }) => {
    test.skip(isMobile(page), 'keyboard shortcut is a desktop feature');
    await openPage(page, '/');
    const search = page.getByRole('combobox', { name: 'Search the site' });
    // The shortcut works once the page is interactive; retry until the dialog opens.
    await expect(async () => {
      await page.keyboard.press('Control+k');
      await expect(search).toBeVisible({ timeout: 1500 });
    }).toPass({ timeout: 15_000 });
    await expect(search).toBeFocused();
    await search.fill('knee replacement');
    await expect(page.getByRole('option').first()).toContainText('Dr. Vikram Singh');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/doctors\/dr-vikram-singh$/);
  });

  test('dark mode toggle is remembered after reload', async ({ page }) => {
    await openPage(page, '/');
    await page.getByRole('button', { name: 'Switch to dark mode' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});
