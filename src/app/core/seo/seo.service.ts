import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { SiteConfigService } from '@core/config/site-config.service';

export interface PageSeo {
  /** Page title without the site name; the title template adds it. */
  title: string;
  description?: string;
  /** Image for social sharing (path or full URL). */
  image?: string;
  /** Set for pages that should not appear in search results. */
  noIndex?: boolean;
  /** Structured data (schema.org) for this page, e.g. a Physician or MedicalSpecialty. */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  /** Breadcrumb trail shown to search engines, root first. */
  breadcrumbs?: { label: string; path: string }[];
}

const JSON_LD_ID = 'page-json-ld';

/**
 * Sets the title, meta description, canonical URL, Open Graph / Twitter tags and
 * structured data for the current page. Runs during prerendering, so every
 * static HTML file has the right tags for search engines and link previews.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly siteConfig = inject(SiteConfigService);

  update(page: PageSeo): void {
    const { seo, brand } = this.siteConfig.config();
    const fullTitle = page.title
      ? seo.titleTemplate.replace('%s', page.title)
      : `${brand.name} — ${brand.tagline}`;
    const description = page.description ?? seo.defaultDescription;
    const url = this.absolute(this.router.url.split(/[?#]/)[0]);
    const image = this.absolute(this.imagePath(page.image) ?? seo.defaultImage);

    this.title.setTitle(fullTitle);
    this.setMeta('name', 'description', description);
    this.setMeta('name', 'robots', page.noIndex ? 'noindex, nofollow' : 'index, follow');
    this.setMeta('property', 'og:type', 'website');
    this.setMeta('property', 'og:site_name', brand.name);
    this.setMeta('property', 'og:title', fullTitle);
    this.setMeta('property', 'og:description', description);
    this.setMeta('property', 'og:url', url);
    this.setMeta('property', 'og:image', image);
    this.setMeta('property', 'og:locale', seo.locale);
    this.setMeta('name', 'twitter:card', 'summary_large_image');
    this.setMeta('name', 'twitter:title', fullTitle);
    this.setMeta('name', 'twitter:description', description);
    this.setMeta('name', 'twitter:image', image);
    this.setCanonical(url);

    const structured = [
      ...(Array.isArray(page.jsonLd) ? page.jsonLd : page.jsonLd ? [page.jsonLd] : []),
      ...(page.breadcrumbs?.length ? [this.breadcrumbList(page.breadcrumbs)] : []),
    ];
    this.setJsonLd(structured);
  }

  /** Turns a site path into a full URL using seo.siteUrl from the config. */
  absolute(pathOrUrl: string): string {
    if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl;
    const base = this.siteConfig.seo().siteUrl.replace(/\/$/, '');
    return `${base}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
  }

  /** Image-pipeline names ("blog/heart") become the large WebP file; paths and URLs pass through. */
  private imagePath(image: string | undefined): string | undefined {
    if (!image) return undefined;
    return /^(https?:)?\//.test(image) ? image : `/images/${image}-1600.webp`;
  }

  private breadcrumbList(items: { label: string; path: string }[]): Record<string, unknown> {
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.label,
        item: this.absolute(item.path),
      })),
    };
  }

  private setMeta(attribute: 'name' | 'property', key: string, content: string): void {
    this.meta.updateTag({ [attribute]: key, content }, `${attribute}="${key}"`);
  }

  private setCanonical(url: string): void {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private setJsonLd(data: Record<string, unknown>[]): void {
    this.document.getElementById(JSON_LD_ID)?.remove();
    if (!data.length) return;
    const script = this.document.createElement('script');
    script.id = JSON_LD_ID;
    script.type = 'application/ld+json';
    // Escape "<" so content can never close the script tag.
    script.textContent = JSON.stringify(data.length === 1 ? data[0] : data).replace(
      /</g,
      '\\u003c',
    );
    this.document.head.appendChild(script);
  }
}
