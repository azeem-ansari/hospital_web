import { render } from '@testing/render';
import { PackageListPageComponent } from './package-list-page.component';

describe('PackageListPageComponent', () => {
  async function setup() {
    const rendered = await render(PackageListPageComponent);
    const compare = () =>
      Array.from(rendered.host.querySelectorAll<HTMLInputElement>('.packages__compare input'));
    const chip = (label: string) =>
      Array.from(rendered.host.querySelectorAll<HTMLButtonElement>('.chip')).find(
        (c) => c.textContent?.trim() === label,
      )!;
    return { ...rendered, compare, chip };
  }

  it('lists every package and only offers audiences that exist', async () => {
    const { all } = await setup();
    expect(all('app-package-card')).toHaveLength(6);
    expect(all('.chip').map((c) => c.textContent?.trim())).toEqual([
      'All',
      'Everyone',
      'Men',
      'Women',
      'Seniors',
    ]);
  });

  it('filters by audience', async () => {
    const { all, chip, settle } = await setup();
    chip('Women').click();
    await settle();
    expect(all('app-package-card .card__title').map((t) => t.textContent?.trim())).toEqual([
      'Comprehensive Health Check — Women',
    ]);
  });

  it('sorts by lowest price', async () => {
    const { all, host, settle } = await setup();
    host.querySelector<HTMLInputElement>('.packages__toolbar input[type="checkbox"]')!.click();
    await settle();
    const prices = all('.package-card__amount').map((p) =>
      Number(p.textContent!.replace(/\D/g, '')),
    );
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it('compares up to three packages side by side', async () => {
    const { compare, all, settle, text } = await setup();
    compare()[0].click();
    await settle();
    expect(all('.compare')).toHaveLength(0); // needs two
    expect(text('.compare-tray')).toContain('1 of 3 selected');
    compare()[1].click();
    compare()[2].click();
    await settle();
    expect(all('.compare__table thead th')).toHaveLength(4);
    expect(compare()[3].disabled).toBe(true); // limit reached
    expect(all('.compare__table tbody tr').length).toBeGreaterThan(3);
  });
});
