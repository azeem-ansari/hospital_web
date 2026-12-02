import { Page } from '@playwright/test';

/**
 * Opens a page and waits until its content has loaded and the app has settled,
 * so clicks reach Angular rather than the not-yet-hydrated HTML.
 */
export async function openPage(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

/** True for the phone-sized test project. */
export const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1366) < 768;
