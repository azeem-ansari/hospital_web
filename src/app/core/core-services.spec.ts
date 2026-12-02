import { DOCUMENT } from '@angular/common';
import { EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { featureEnabled } from '@core/config/feature.guard';
import { SiteConfigService } from '@core/config/site-config.service';
import { ThemeService } from '@core/config/theme.service';
import { DirectoryService } from '@core/content/directory.service';
import { provideContent } from '@core/content/provide-content';
import { NavigationService } from '@core/layout/navigation.service';
import { SiteConfig } from '@core/models/site-config.model';
import { searchEntries } from '@core/search/search-index';
import { SearchService } from '@core/search/search.service';
import { provideTestContent } from '@testing/content.testing';
import { provideTestingDefaults, testSiteConfig } from '@testing/site-config.testing';

function setup(config: SiteConfig = testSiteConfig) {
  TestBed.configureTestingModule({
    providers: [provideTestingDefaults(config), provideTestContent()],
  });
}

describe('ThemeService', () => {
  beforeEach(() => setup());
  afterEach(() => localStorage.clear());

  it('writes brand colours, radius and fonts as CSS variables', () => {
    const theme = TestBed.inject(ThemeService);
    theme.applyBrand({ ...testSiteConfig.theme, primary: '#112233', radius: '10px' });
    const style = TestBed.inject(DOCUMENT).documentElement.style;
    expect(style.getPropertyValue('--brand-primary')).toBe('#112233');
    expect(style.getPropertyValue('--radius')).toBe('10px');
    expect(style.getPropertyValue('--font-heading')).toContain(testSiteConfig.theme.fontHeading);
  });

  it('toggles dark mode and remembers the choice', () => {
    const theme = TestBed.inject(ThemeService);
    const html = TestBed.inject(DOCUMENT).documentElement;
    theme.setColorMode('light');
    theme.toggleColorMode();
    expect(theme.mode()).toBe('dark');
    expect(html.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('color-mode')).toBe('dark');
    theme.toggleColorMode();
    expect(theme.mode()).toBe('light');
  });

  it('reads back the mode applied before Angular started', () => {
    const theme = TestBed.inject(ThemeService);
    TestBed.inject(DOCUMENT).documentElement.setAttribute('data-theme', 'dark');
    theme.syncColorMode();
    expect(theme.mode()).toBe('dark');
    TestBed.inject(DOCUMENT).documentElement.removeAttribute('data-theme');
  });
});

describe('DirectoryService', () => {
  beforeEach(() => setup());

  it('joins every doctor with existing specialities and branches', async () => {
    const doctors = await firstValueFrom(TestBed.inject(DirectoryService).doctors$);
    expect(doctors.length).toBe(24);
    for (const d of doctors) {
      expect(d.specialityList.length).toBe(d.specialities.length);
      expect(d.branchList.length).toBe(d.branches.length);
      expect(d.cities.length).toBeGreaterThan(0);
    }
  });

  it('finds doctors by speciality and branch', async () => {
    const directory = TestBed.inject(DirectoryService);
    const cardiologists = await firstValueFrom(directory.doctorsForSpeciality('cardiology'));
    expect(cardiologists.map((d) => d.slug).sort()).toEqual([
      'dr-arvind-mehrotra',
      'dr-sunita-rao',
    ]);
    const atClinic = await firstValueFrom(directory.doctorsAtBranch('gomti-nagar-lucknow'));
    expect(atClinic.every((d) => d.branches.includes('gomti-nagar-lucknow'))).toBe(true);
  });

  it('counts doctors per branch and returns undefined for unknown slugs', async () => {
    const directory = TestBed.inject(DirectoryService);
    const branch = await firstValueFrom(directory.branch('hazratganj-lucknow'));
    expect(branch?.doctorCount).toBeGreaterThan(10);
    expect(await firstValueFrom(directory.branch('nowhere'))).toBeUndefined();
    expect(await firstValueFrom(directory.doctor('dr-nobody'))).toBeUndefined();
  });
});

describe('NavigationService and content menus', () => {
  it('fills the Specialities and Hospitals menus from content', () => {
    TestBed.configureTestingModule({
      // provideContent wires the menus; the in-memory repository, listed last, serves the data.
      providers: [provideTestingDefaults(), provideContent(), provideTestContent()],
    });
    const menu = TestBed.inject(NavigationService).mainMenu();
    const specialities = menu.find((item) => item.source === 'specialities');
    expect(specialities?.children?.length).toBe(20);
    expect(specialities?.children?.[0].path).toMatch(/^\/specialities\//);
  });

  it('hides links to switched-off features', () => {
    const config = structuredClone(testSiteConfig);
    config.features.blog = false;
    config.features.careers = false;
    setup(config);
    const nav = TestBed.inject(NavigationService);
    const paths = [
      ...nav.mainMenu().flatMap((i) => [i.path, ...(i.children ?? []).map((c) => c.path)]),
      ...nav.footerColumns().flatMap((c) => c.links.map((l) => l.path)),
    ];
    expect(paths).not.toContain('/blog');
    expect(paths).not.toContain('/careers');
    expect(paths).toContain('/doctors');
  });
});

describe('featureEnabled guard', () => {
  it('matches routes only for switched-on features', () => {
    const config = structuredClone(testSiteConfig);
    config.features.careers = false;
    setup(config);
    TestBed.inject(SiteConfigService).use(config);
    const injector = TestBed.inject(EnvironmentInjector);
    const check = (flag: 'blog' | 'careers') =>
      runInInjectionContext(injector, () => featureEnabled(flag)({}, [], {} as never));
    expect(check('blog')).toBe(true);
    expect(check('careers')).toBe(false);
  });
});

describe('SearchService', () => {
  beforeEach(() => setup());

  it('indexes doctors, specialities, locations, packages, articles and key pages', async () => {
    const entries = await firstValueFrom(TestBed.inject(SearchService).entries$);
    const kinds = new Set(entries.map((e) => e.kind));
    expect([...kinds].sort()).toEqual([
      'Article',
      'Doctor',
      'Location',
      'Package',
      'Page',
      'Speciality',
    ]);
  });

  it('finds a speciality by symptom and a doctor by expertise', async () => {
    const entries = await firstValueFrom(TestBed.inject(SearchService).entries$);
    expect(searchEntries(entries, 'toothache')[0].title).toBe('Dental Care');
    expect(searchEntries(entries, 'cataract').some((e) => e.title === 'Dr. Rakesh Gupta')).toBe(
      true,
    );
  });
});
