import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideTestingDefaults, testSiteConfig } from '@testing/site-config.testing';
import { SeoService } from './seo.service';

describe('SeoService', () => {
  let seo: SeoService;
  let doc: Document;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideTestingDefaults()] });
    seo = TestBed.inject(SeoService);
    doc = TestBed.inject(DOCUMENT);
  });

  const meta = (selector: string) => doc.head.querySelector(selector)?.getAttribute('content');

  it('applies the title template and description', () => {
    seo.update({ title: 'Find a doctor', description: 'Search our doctors.' });
    expect(TestBed.inject(Title).getTitle()).toBe(
      testSiteConfig.seo.titleTemplate.replace('%s', 'Find a doctor'),
    );
    expect(meta('meta[name="description"]')).toBe('Search our doctors.');
    expect(meta('meta[property="og:title"]')).toContain('Find a doctor');
  });

  it('uses the brand name and tagline on the homepage', () => {
    seo.update({ title: '' });
    expect(TestBed.inject(Title).getTitle()).toBe(
      `${testSiteConfig.brand.name} — ${testSiteConfig.brand.tagline}`,
    );
  });

  it('builds absolute URLs from the configured site URL', () => {
    expect(seo.absolute('/doctors')).toBe(`${testSiteConfig.seo.siteUrl}/doctors`);
    expect(seo.absolute('https://cdn.example.com/a.jpg')).toBe('https://cdn.example.com/a.jpg');
  });

  it('turns image-pipeline names into WebP URLs for social sharing', () => {
    seo.update({ title: 'Article', image: 'blog/heart' });
    expect(meta('meta[property="og:image"]')).toBe(
      `${testSiteConfig.seo.siteUrl}/images/blog/heart-1600.webp`,
    );
  });

  it('writes structured data and breadcrumbs, and blocks indexing when asked', () => {
    seo.update({
      title: 'Doctor',
      noIndex: true,
      jsonLd: { '@type': 'Physician', name: 'Dr. A' },
      breadcrumbs: [{ label: 'Home', path: '/' }],
    });
    const data = JSON.parse(doc.getElementById('page-json-ld')?.textContent ?? '[]');
    expect(data.map((d: { '@type': string }) => d['@type'])).toEqual([
      'Physician',
      'BreadcrumbList',
    ]);
    expect(meta('meta[name="robots"]')).toBe('noindex, nofollow');
  });
});
