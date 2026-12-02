import { expect, test } from '@playwright/test';
import { isMobile, openPage } from './helpers';

const PAGES = [
  '/',
  '/specialities',
  '/specialities/cardiology',
  '/doctors',
  '/doctors/dr-arvind-mehrotra',
  '/branches',
  '/branches/hazratganj-lucknow',
  '/packages',
  '/appointment?doctor=dr-arvind-mehrotra&branch=hazratganj-lucknow&speciality=cardiology&step=2',
  '/about',
  '/blog',
  '/blog/stroke-be-fast',
  '/careers',
  '/contact',
];

test.describe('responsive layout', () => {
  for (const path of PAGES) {
    test(`${path.split('?')[0]} fits the screen without sideways scrolling`, async ({ page }) => {
      test.skip(!isMobile(page), 'checked on the phone-sized project');
      await openPage(page, path);
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
    });
  }
});
