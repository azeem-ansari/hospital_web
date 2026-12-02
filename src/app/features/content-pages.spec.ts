import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { render } from '@testing/render';
import { AboutPageComponent } from './about/about-page.component';
import { ArticlePageComponent } from './blog/article-page.component';
import { BlogListPageComponent } from './blog/blog-list-page.component';
import { InfoPageComponent } from './legal/info-page.component';
import { NotFoundPageComponent } from './not-found/not-found-page.component';

describe('AboutPageComponent', () => {
  it('shows the story, numbers, values, milestones and leadership', async () => {
    const { all, host } = await render(AboutPageComponent);
    expect(all('.story__text').length).toBeGreaterThan(0);
    expect(all('.about-stats__value').length).toBeGreaterThan(0);
    expect(all('[aria-labelledby="values-title"] .value-card')).toHaveLength(4);
    expect(all('.timeline__item')).toHaveLength(6);
    expect(all('.leader-card')).toHaveLength(4);
    expect(host.querySelector('.story__media img')).not.toBeNull();
    expect(TestBed.inject(Title).getTitle()).toContain('About us');
  });
});

describe('BlogListPageComponent', () => {
  it('lists all articles and filters by topic', async () => {
    const { all, host, settle } = await render(BlogListPageComponent);
    expect(all('app-article-card')).toHaveLength(6);
    const emergency = Array.from(host.querySelectorAll<HTMLButtonElement>('.chip')).find(
      (c) => c.textContent?.trim() === 'Emergency',
    )!;
    emergency.click();
    await settle();
    expect(all('app-article-card')).toHaveLength(2);
    expect(emergency.getAttribute('aria-pressed')).toBe('true');
  });
});

describe('ArticlePageComponent', () => {
  it('renders the article body, author, share links and related reading', async () => {
    const { text, all, host } = await render(ArticlePageComponent, { slug: 'stroke-be-fast' });
    expect(text('h1')).toBeTruthy();
    expect(host.querySelector('.prose')!.innerHTML.length).toBeGreaterThan(200);
    expect(all('.article-share a')).toHaveLength(3);
    expect(all('app-article-card')).toHaveLength(3);
    // The other "Emergency" article is the most related.
    expect(all('app-article-card .card__title')[0].textContent).toMatch(/heart attack/i);
    expect(TestBed.inject(Title).getTitle()).toContain(text('h1'));
  });

  it('shows "not found" and asks search engines not to index it', async () => {
    const { text } = await render(ArticlePageComponent, { slug: 'no-such-article' });
    expect(text('h1, h2')).toBe("We couldn't find that article");
    expect(TestBed.inject(Meta).getTag('name="robots"')?.content).toContain('noindex');
  });
});

describe('InfoPageComponent', () => {
  it('renders a Markdown page', async () => {
    const { text, host } = await render(InfoPageComponent, { slug: 'privacy' });
    expect(text('h1')).toBe('Privacy policy');
    expect(text('.info__updated')).toMatch(/^Last updated \d{1,2} \w+ \d{4}$/);
    expect(host.querySelector('.prose h2')).not.toBeNull();
  });

  it('shows "page not found" for a missing page', async () => {
    const { host } = await render(InfoPageComponent, { slug: 'missing' });
    expect(host.textContent).toContain('Page not found');
  });
});

describe('NotFoundPageComponent', () => {
  it('offers useful shortcuts', async () => {
    const { all, text } = await render(NotFoundPageComponent);
    expect(text('h1')).toBe("We couldn't find that page");
    expect(
      all<HTMLAnchorElement>('.not-found__shortcut').map((a) => a.getAttribute('href')),
    ).toEqual(['/doctors', '/specialities', '/appointment', '/contact']);
  });
});
