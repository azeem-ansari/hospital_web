import { expect, test } from '@playwright/test';
import { openPage } from './helpers';

test.describe('site shell', () => {
  test('home page loads with branding, one h1 and the key sections', async ({ page }) => {
    await openPage(page, '/');
    await expect(page).toHaveTitle(/Medora Hospitals/);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'Complete care under one roof' })).toBeVisible();
    await expect(page.locator('footer')).toContainText('All rights reserved');
  });

  test('photos load with responsive sources', async ({ page }) => {
    for (const path of ['/', '/specialities/cardiology', '/branches/hazratganj-lucknow']) {
      await openPage(page, path);
      const photo = page.locator('app-media img').first();
      await expect(photo).toHaveAttribute('srcset', /480w.*2400w/);
      await expect
        .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
    }
  });

  test('unknown URLs show the friendly 404 page', async ({ page }) => {
    await openPage(page, '/this-page-does-not-exist');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText("We couldn't find that page");
    await expect(page.getByRole('link', { name: 'Find a doctor' }).first()).toBeVisible();
  });

  test('every page in the main menu opens', async ({ page }) => {
    test.setTimeout(120_000); // visits nine pages, each with photos
    for (const [path, heading] of [
      ['/about', /The story of/],
      ['/specialities', 'Our specialities'],
      ['/doctors', 'Find a doctor'],
      ['/branches', 'Our hospitals and clinics'],
      ['/packages', 'Health check-up packages'],
      ['/blog', 'Advice from our doctors'],
      ['/careers', 'Build your career in caring'],
      ['/contact', 'Contact us'],
      ['/privacy', 'Privacy policy'],
    ] as const) {
      await openPage(page, path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    }
  });
});
