import { expect, test } from '@playwright/test';
import { isMobile, openPage } from './helpers';

test.describe('doctor directory', () => {
  test('search narrows results and is kept in the URL', async ({ page }) => {
    await openPage(page, '/doctors');
    await page.getByRole('searchbox', { name: 'Search doctors' }).fill('knee');
    await expect(page).toHaveURL(/q=knee/);
    await expect(page.locator('.directory__count')).toHaveText(/Showing 1 of 1 doctor/);
    await expect(page.getByRole('heading', { name: 'Dr. Vikram Singh' })).toBeVisible();
  });

  test('filters combine and can be cleared', async ({ page }) => {
    await openPage(page, '/doctors?speciality=cardiology');
    await expect(page.locator('.directory__count')).toHaveText(/of 2 doctors/);
    if (isMobile(page)) await page.getByRole('button', { name: /Filters/ }).click();
    await page.locator('.directory__days').getByRole('button', { name: 'Sat' }).click();
    await expect(page).toHaveURL(/day=sat/);
    await expect(page.locator('.directory__count')).toHaveText(/of 2 doctors/);
    await page.locator('.directory__days').getByRole('button', { name: 'Sun' }).click();
    await expect(
      page.getByRole('heading', { name: 'No doctors match these filters' }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Clear all filters' }).last().click();
    await expect(page.locator('.directory__count')).toHaveText(/of 24 doctors/);
  });

  test('a doctor profile shows OPD timings and a booking link', async ({ page }) => {
    await openPage(page, '/doctors/dr-arvind-mehrotra');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dr. Arvind Mehrotra');
    await expect(page.locator('.timings__item')).toHaveCount(2);
    await expect(page.locator('.timings__item').first()).toContainText('Mon – Fri');
    await expect(
      page.locator('.profile-card').getByRole('link', { name: 'Book appointment' }),
    ).toHaveAttribute('href', /doctor=dr-arvind-mehrotra/);
  });

  test('an unknown doctor shows a helpful message', async ({ page }) => {
    await openPage(page, '/doctors/dr-nobody');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      "We couldn't find that doctor",
    );
  });
});
