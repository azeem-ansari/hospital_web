import { DialogRef } from '@angular/cdk/dialog';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SiteConfigService } from '@core/config/site-config.service';
import { testSiteConfig } from '@testing/site-config.testing';
import { render } from '@testing/render';
import { MobileMenuComponent } from './mobile-menu/mobile-menu.component';
import { QuickActionsComponent } from './quick-actions/quick-actions.component';
import { SearchDialogComponent } from './search-dialog/search-dialog.component';
import { SiteFooterComponent } from './site-footer/site-footer.component';
import { SiteHeaderComponent } from './site-header/site-header.component';

const dialogRef = { close: vi.fn() };

describe('SiteHeaderComponent', () => {
  it('shows the emergency and appointment numbers as tap-to-call links', async () => {
    const { all } = await render(SiteHeaderComponent);
    const tel = all<HTMLAnchorElement>('.utility-bar a[href^="tel:"]').map((a) =>
      a.getAttribute('href'),
    );
    expect(tel).toEqual(['tel:+910000010800', 'tel:+910000020900']);
  });

  it('renders every main menu item from the config', async () => {
    const { all } = await render(SiteHeaderComponent);
    const labels = all('.nav__item > .nav__link').map((el) => el.textContent?.trim());
    expect(labels).toEqual(testSiteConfig.navigation.main.map((item) => item.label));
  });

  it('opens and closes a dropdown with click and Escape', async () => {
    const { host, settle } = await render(SiteHeaderComponent);
    const toggle = host.querySelector<HTMLButtonElement>('.nav__link--toggle')!;
    toggle.click();
    await settle();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(host.querySelector('.nav__panel.is-open')).not.toBeNull();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await settle();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('switches the dark-mode button label', async () => {
    const { host, settle } = await render(SiteHeaderComponent);
    const button = host.querySelector<HTMLButtonElement>('button[aria-label^="Switch to"]')!;
    const before = button.getAttribute('aria-label');
    button.click();
    await settle();
    expect(button.getAttribute('aria-label')).not.toBe(before);
    document.documentElement.removeAttribute('data-theme');
    localStorage.clear();
  });
});

describe('SiteFooterComponent', () => {
  it('shows brand, address, social links and the legal links', async () => {
    const { host, all } = await render(SiteFooterComponent);
    expect(host.textContent).toContain(testSiteConfig.contact.address);
    expect(all('.footer__social a')).toHaveLength(4);
    const legal = all<HTMLAnchorElement>('.footer__bottom a').map((a) => a.getAttribute('href'));
    expect(legal).toEqual(['/privacy', '/terms', '/patient-rights']);
    expect(host.textContent).toContain(`© ${new Date().getFullYear()}`);
  });
});

describe('QuickActionsComponent', () => {
  it('offers emergency, WhatsApp, booking, call and directions', async () => {
    const { all } = await render(QuickActionsComponent);
    const labels = all('.quick-bar__item span:last-child').map((s) => s.textContent?.trim());
    expect(labels).toEqual(['Emergency', 'WhatsApp', 'Book', 'Call', 'Directions']);
    const hrefs = all<HTMLAnchorElement>('.quick-bar a').map((a) => a.getAttribute('href') ?? '');
    expect(hrefs.some((h) => h.startsWith('https://wa.me/910000020900?text='))).toBe(true);
    expect(hrefs.some((h) => h.startsWith('https://www.google.com/maps/search/'))).toBe(true);
  });

  it('hides WhatsApp when the feature is switched off', async () => {
    const config = structuredClone(testSiteConfig);
    config.features.whatsappButton = false;
    const { all, settle } = await render(QuickActionsComponent);
    TestBed.inject(SiteConfigService).use(config);
    await settle();
    const labels = all('.quick-bar__item span:last-child').map((s) => s.textContent?.trim());
    expect(labels).not.toContain('WhatsApp');
    expect(all('.fab')).toHaveLength(0);
  });
});

describe('MobileMenuComponent', () => {
  it('lists the menu, booking and emergency actions, and closes on navigation', async () => {
    const { all, host } = await render(MobileMenuComponent, {}, [
      { provide: DialogRef, useValue: dialogRef },
    ]);
    expect(all('.drawer__nav > ul > li')).toHaveLength(testSiteConfig.navigation.main.length);
    expect(host.textContent).toContain('Book appointment');
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    host.querySelector<HTMLAnchorElement>('.drawer__link')!.click();
    expect(dialogRef.close).toHaveBeenCalled();
  });
});

describe('SearchDialogComponent', () => {
  async function open() {
    const rendered = await render(SearchDialogComponent, {}, [
      { provide: DialogRef, useValue: dialogRef },
    ]);
    const input = rendered.host.querySelector<HTMLInputElement>('input')!;
    const search = async (value: string) => {
      input.value = value;
      input.dispatchEvent(new Event('input'));
      await rendered.settle();
    };
    return { ...rendered, input, search };
  }

  it('suggests popular searches before typing', async () => {
    const { all } = await open();
    expect(all('.search__suggest .chip').length).toBeGreaterThan(0);
  });

  it('shows ranked results and moves the active option with arrow keys', async () => {
    const { all, input, search, settle } = await open();
    await search('cardiology');
    const options = all('[role="option"]');
    expect(options.length).toBeGreaterThan(1);
    expect(options[0].getAttribute('aria-selected')).toBe('true');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    await settle();
    expect(all('[role="option"]')[1].getAttribute('aria-selected')).toBe('true');
    expect(input.getAttribute('aria-activedescendant')).toBe('search-result-1');
  });

  it('opens the active result with Enter', async () => {
    const { input, search } = await open();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    await search('meera');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(navigate).toHaveBeenCalledWith('/doctors/dr-meera-iyer');
    expect(dialogRef.close).toHaveBeenCalled();
  });

  it('says so when nothing matches', async () => {
    const { text, search } = await open();
    await search('zzzz');
    expect(text('.search__empty')).toContain('No results for "zzzz"');
  });
});
