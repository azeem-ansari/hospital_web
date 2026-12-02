import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openPage } from './helpers';

const PAGES = [
  '/',
  '/doctors',
  '/doctors/dr-kavita-joshi',
  '/specialities/neurology',
  '/branches/hazratganj-lucknow',
  '/packages',
  '/appointment',
  '/blog/managing-diabetes-daily',
  '/contact',
];

test.describe('accessibility (axe, WCAG 2.2 AA)', () => {
  for (const path of PAGES) {
    test(`${path} has no serious or critical issues`, async ({ page }) => {
      await openPage(page, path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        // Third-party map tiles are images we don't control.
        .exclude('.leaflet-tile-pane')
        .analyze();
      const blocking = results.violations.filter((v) =>
        ['serious', 'critical'].includes(v.impact ?? ''),
      );
      expect(
        blocking.map(
          (v) => `${v.id}: ${v.help} (${v.nodes.length}× e.g. ${v.nodes[0]?.target.join(' ')})`,
        ),
      ).toEqual([]);
    });
  }
});
