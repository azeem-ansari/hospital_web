import { TestBed } from '@angular/core/testing';
import { render } from '@testing/render';
import { AccordionComponent } from './accordion/accordion.component';
import { EmptyStateComponent } from './empty-state/empty-state.component';
import { LogoComponent } from './logo/logo.component';
import { MediaComponent } from './media/media.component';
import { PageHeroComponent } from './page-hero/page-hero.component';
import { SectionHeaderComponent } from './section-header/section-header.component';

describe('MediaComponent', () => {
  it('renders an optimised responsive image when there is a photo', async () => {
    const { host } = await render(MediaComponent, {
      image: { src: 'doctors/asha', alt: 'Dr. Asha' },
      sizes: '50vw',
      ratio: '4/3',
    });
    const img = host.querySelector('img')!;
    expect(img.getAttribute('alt')).toBe('Dr. Asha');
    expect(img.getAttribute('srcset')).toContain('images/doctors/asha-480.webp 480w');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(host.style.aspectRatio).toBe('4 / 3');
  });

  it('loads eagerly when marked as priority', async () => {
    const { host } = await render(MediaComponent, {
      image: { src: 'hero/a', alt: 'A' },
      priority: true,
    });
    expect(host.querySelector('img')?.getAttribute('loading')).toBe('eager');
  });

  it('shows brand artwork with an icon, or initials, when there is no photo', async () => {
    const withIcon = await render(MediaComponent, { icon: 'brain' });
    expect(withIcon.host.querySelector('img')).toBeNull();
    expect(withIcon.host.querySelector('app-icon')).not.toBeNull();
    TestBed.resetTestingModule();
    const withInitials = await render(MediaComponent, { initials: 'AV' });
    expect(withInitials.text('.media__initials')).toBe('AV');
  });
});

describe('AccordionComponent', () => {
  const items = [
    { title: 'Q1', body: 'A1' },
    { title: 'Q2', body: 'A2' },
  ];

  it('renders one native details element per item, sharing a group name', async () => {
    const { all } = await render(AccordionComponent, { items });
    const details = all<HTMLDetailsElement>('details');
    expect(details).toHaveLength(2);
    expect(details[0].getAttribute('name')).toBe(details[1].getAttribute('name'));
    expect(details.map((d) => d.querySelector('summary')?.textContent)).toEqual(['Q1', 'Q2']);
  });

  it('can open the first item', async () => {
    const { all } = await render(AccordionComponent, { items, openFirst: true });
    expect(all<HTMLDetailsElement>('details').map((d) => d.open)).toEqual([true, false]);
  });
});

describe('PageHeroComponent', () => {
  it('renders breadcrumb, title and lead', async () => {
    const { all, text } = await render(PageHeroComponent, {
      title: 'Find a doctor',
      lead: 'Search our doctors.',
      crumbs: [{ label: 'Doctors' }],
    });
    expect(text('h1')).toBe('Find a doctor');
    expect(text('.lead')).toBe('Search our doctors.');
    const crumbs = all('.breadcrumb li');
    expect(crumbs.map((c) => c.textContent?.trim())).toEqual(['Home', 'Doctors']);
    expect(crumbs[1].querySelector('[aria-current="page"]')).not.toBeNull();
  });
});

describe('SectionHeaderComponent', () => {
  it('renders eyebrow, title with its id and subtitle', async () => {
    const { host, text } = await render(SectionHeaderComponent, {
      eyebrow: 'Our experts',
      title: 'Meet our doctors',
      subtitle: 'Experienced specialists.',
      titleId: 'doctors-title',
      align: 'center',
    });
    expect(text('.eyebrow')).toBe('Our experts');
    expect(host.querySelector('h2')?.id).toBe('doctors-title');
    expect(text('.section-header__subtitle')).toBe('Experienced specialists.');
    expect(host.classList).toContain('section-header--center');
  });
});

describe('LogoComponent', () => {
  it('draws the built-in mark with the name and tagline', async () => {
    const { host, text } = await render(LogoComponent, { name: 'Medora', tagline: 'Care' });
    expect(host.querySelector('svg.logo__mark')).not.toBeNull();
    expect(text('.logo__name')).toBe('Medora');
    expect(text('.logo__tagline')).toBe('Care');
  });

  it('uses the configured logo image instead when set', async () => {
    const { host } = await render(LogoComponent, { name: 'Medora', src: '/logo/logo.svg' });
    const img = host.querySelector('img');
    expect(img?.getAttribute('src')).toBe('/logo/logo.svg');
    expect(img?.getAttribute('alt')).toBe('Medora');
  });
});

describe('EmptyStateComponent', () => {
  it('shows a title, explanation and a way forward', async () => {
    const { text, host } = await render(EmptyStateComponent, {
      title: 'Not found',
      text: 'Try again.',
      linkLabel: 'Go home',
      linkPath: '/doctors',
    });
    expect(text('h1')).toBe('Not found');
    expect(text('.lead')).toBe('Try again.');
    expect(host.querySelector('a')?.getAttribute('href')).toBe('/doctors');
  });
});
