import { TestBed } from '@angular/core/testing';
import { provideTestingDefaults, testSiteConfig } from '@testing/site-config.testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideTestingDefaults()],
    });
  });

  async function render() {
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders the layout landmarks', async () => {
    const host = await render();
    expect(host.querySelector('app-site-header')).not.toBeNull();
    expect(host.querySelector('main#main-content')).not.toBeNull();
    expect(host.querySelector('footer')).not.toBeNull();
  });

  it('offers a skip link to the main content', async () => {
    const host = await render();
    const skip = host.querySelector<HTMLAnchorElement>('.skip-link');
    expect(skip?.getAttribute('href')).toBe('#main-content');
  });

  it('shows the brand name and emergency number from the config', async () => {
    const host = await render();
    expect(host.textContent).toContain(testSiteConfig.brand.name);
    const emergencyLinks = host.querySelectorAll(`a[href="tel:${'+910000010800'}"]`);
    expect(emergencyLinks.length).toBeGreaterThan(0);
  });
});
