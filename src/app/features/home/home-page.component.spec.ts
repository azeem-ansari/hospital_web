import { TestBed } from '@angular/core/testing';
import { provideTestContent } from '@testing/content.testing';
import { provideTestingDefaults } from '@testing/site-config.testing';
import { HomePageComponent } from './home-page.component';

describe('HomePageComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideTestingDefaults(), provideTestContent()],
    });
  });

  async function render() {
    const fixture = TestBed.createComponent(HomePageComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    fixture.destroy();
    return host;
  }

  it('renders exactly one main heading, from the first hero slide', async () => {
    const host = await render();
    const headings = host.querySelectorAll('h1');
    expect(headings).toHaveLength(1);
    expect(headings[0].textContent).toContain('Expert care');
  });

  it('renders the sections enabled in home.json', async () => {
    const host = await render();
    expect(host.querySelector('app-hero-section')).not.toBeNull();
    expect(host.querySelector('app-quick-actions-section')).not.toBeNull();
    expect(host.querySelector('app-stats-section')).not.toBeNull();
    expect(host.querySelector('app-booking-cta-section')).not.toBeNull();
  });
});
