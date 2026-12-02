import { expect, test } from '@playwright/test';
import { openPage } from './helpers';

test.describe('appointment booking', () => {
  test.beforeEach(async ({ page }) => {
    // Capture the WhatsApp hand-off instead of opening a real tab.
    await page.addInitScript(() => {
      (window as unknown as { openedUrls: string[] }).openedUrls = [];
      window.open = (url?: string | URL) => {
        (window as unknown as { openedUrls: string[] }).openedUrls.push(String(url));
        return null;
      };
    });
  });

  test('books with a chosen doctor from start to finish', async ({ page }) => {
    await openPage(page, '/appointment?doctor=dr-arvind-mehrotra');

    // Step 1 — location and speciality are pre-filled from the doctor.
    await expect(
      page.getByRole('heading', { name: 'Where would you like to be seen?' }),
    ).toBeVisible();
    await expect(page.locator('.booking__summary')).toContainText('Cardiology & Cardiac Surgery');
    await page.getByRole('button', { name: 'Continue' }).click();

    // Step 2 — the doctor is already selected.
    await expect(page.getByRole('heading', { name: 'Choose your doctor' })).toBeVisible();
    await page.getByRole('button', { name: 'Continue' }).click();

    // Step 3 — first open day, first slot.
    await expect(page.getByRole('heading', { name: 'Pick a date and time' })).toBeVisible();
    await page.locator('.date-strip__day:not([disabled])').first().click();
    await page.locator('.slots .chip').first().click();
    await expect(page.locator('.slots .chip').first()).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
    await page.getByRole('button', { name: 'Continue' }).click();
    // Choices are written to the URL when moving on, so a refresh keeps them.
    await expect(page).toHaveURL(/date=\d{4}-\d{2}-\d{2}&time=\d{2}:\d{2}&step=3/);

    // Step 4 — validation, then details.
    await expect(page.getByRole('heading', { name: 'Who is the appointment for?' })).toBeVisible();
    await page.getByRole('button', { name: 'Confirm booking' }).click();
    await expect(page.getByText("Please enter the patient's name.")).toBeVisible();

    await page.getByLabel("Patient's full name *").fill('Asha Verma');
    await page.getByLabel('Mobile number *').fill('9876543210');
    await page.getByLabel(/I agree to be contacted/).check();
    await page.waitForTimeout(3000); // the spam guard ignores instant submissions
    await page.getByRole('button', { name: 'Confirm booking' }).click();

    await expect(page.getByRole('heading', { name: /Almost done/ })).toBeVisible();
    await expect(page.locator('.confirm__details')).toContainText(/APT-[A-Z0-9]{6}/);
    const opened = await page.evaluate(
      () => (window as unknown as { openedUrls: string[] }).openedUrls,
    );
    expect(opened[0]).toContain('https://wa.me/');
    expect(decodeURIComponent(opened[0])).toContain('Patient: Asha Verma');
  });

  test('health package bookings skip the doctor step', async ({ page }) => {
    await openPage(page, '/appointment?package=essential-health-check');
    await expect(page.locator('.booking__package')).toContainText('Essential Health Check');
    await expect(page.locator('.stepper__step')).toHaveCount(3);
  });
});
