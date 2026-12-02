import { DoctorView } from '@core/content/directory.service';
import {
  ArticleMeta,
  Branch,
  HealthPackage,
  Speciality,
  Testimonial,
} from '@core/models/content.models';
import { render } from '@testing/render';
import { ArticleCardComponent } from './article-card/article-card.component';
import { BranchCardComponent } from './branch-card/branch-card.component';
import { DoctorCardComponent } from './doctor-card/doctor-card.component';
import { PackageCardComponent } from './package-card/package-card.component';
import { SpecialityCardComponent } from './speciality-card/speciality-card.component';
import { TestimonialCardComponent } from './testimonial-card/testimonial-card.component';

const cardiology = {
  slug: 'cardiology',
  name: 'Cardiology',
  icon: 'heart-pulse',
  summary: 'Heart care.',
} as Speciality;

const branch = {
  slug: 'hazratganj-lucknow',
  name: 'Super Speciality Hospital, Hazratganj',
  city: 'Lucknow',
  type: 'hospital',
  emergency: true,
  address: 'Ashok Marg, Lucknow',
  phone: '+91 00000 10801',
  timings: 'Emergency 24 × 7',
  coordinates: { lat: 26.85, lng: 80.94 },
} as Branch;

describe('DoctorCardComponent', () => {
  const doctor = {
    slug: 'dr-asha-verma',
    name: 'Dr. Asha Verma',
    designation: 'Senior Consultant',
    experienceYears: 15,
    languages: ['English', 'Hindi'],
    specialityList: [cardiology],
    cities: ['Lucknow', 'Kanpur'],
  } as DoctorView;

  it('shows name, speciality, experience, cities and languages', async () => {
    const { text, host } = await render(DoctorCardComponent, { doctor });
    expect(text('.card__title')).toBe('Dr. Asha Verma');
    expect(text('.doctor-card__speciality')).toBe('Cardiology');
    expect(text('.doctor-card__exp')).toContain('15+ yrs');
    expect(host.textContent).toContain('Lucknow, Kanpur');
    expect(host.textContent).toContain('English, Hindi');
  });

  it('shows initials when there is no photo', async () => {
    const { text } = await render(DoctorCardComponent, { doctor });
    expect(text('.media__initials')).toBe('AV');
  });

  it('links to the profile and to booking with this doctor', async () => {
    const { all } = await render(DoctorCardComponent, { doctor });
    const hrefs = all<HTMLAnchorElement>('a').map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('/doctors/dr-asha-verma');
    expect(hrefs).toContain('/appointment?doctor=dr-asha-verma');
  });

  it('can use an h2 heading for directory pages', async () => {
    const { host } = await render(DoctorCardComponent, { doctor, headingLevel: 2 });
    expect(host.querySelector('h2')?.textContent).toContain('Dr. Asha Verma');
  });
});

describe('PackageCardComponent', () => {
  const pkg: HealthPackage = {
    slug: 'basic',
    name: 'Basic Check',
    audience: 'women',
    summary: 'Yearly check.',
    testGroups: [
      { name: 'Blood', tests: ['CBC', 'ESR'] },
      { name: 'Heart', tests: ['ECG'] },
      { name: 'Kidney', tests: ['Creatinine'] },
    ],
    mrp: 2000,
    price: 999,
    validUntil: '2027-03-31',
    branches: [],
    popular: true,
  };

  it('shows price, crossed-out MRP, savings and the number of tests', async () => {
    const { text, host } = await render(PackageCardComponent, { pkg });
    expect(text('.package-card__amount')).toBe('₹999');
    expect(text('.package-card__mrp')).toContain('₹2,000');
    expect(host.textContent).toContain('Save 50%');
    expect(text('.package-card__count')).toContain('4 tests');
    expect(host.textContent).toContain('For women');
  });

  it('highlights the most popular package', async () => {
    const { host, text } = await render(PackageCardComponent, { pkg });
    expect(host.classList).toContain('is-popular');
    expect(text('.package-card__ribbon')).toContain('Most popular');
  });

  it('limits the visible test groups and says how many more there are', async () => {
    const { all, text } = await render(PackageCardComponent, { pkg, visibleGroups: 2 });
    expect(all('.package-card__groups li:not(.package-card__more)')).toHaveLength(2);
    expect(text('.package-card__more')).toBe('+ 1 more');
  });

  it('shows the offer end date and links to booking this package', async () => {
    const { text, host } = await render(PackageCardComponent, { pkg });
    expect(text('.package-card__validity')).toBe('Offer valid till 31 Mar 2027');
    expect(host.querySelector('a')?.getAttribute('href')).toBe('/appointment?package=basic');
  });

  it('hides savings when there is no discount', async () => {
    const { host } = await render(PackageCardComponent, { pkg: { ...pkg, price: 2000 } });
    expect(host.querySelector('.package-card__mrp')).toBeNull();
  });
});

describe('BranchCardComponent', () => {
  it('shows type, emergency badge, address and timings', async () => {
    const { host, text } = await render(BranchCardComponent, { branch });
    expect(host.textContent).toContain('Hospital');
    expect(host.textContent).toContain('24 × 7 Emergency');
    expect(text('.branch-card__city')).toBe('Lucknow');
    expect(host.textContent).toContain('Ashok Marg, Lucknow');
  });

  it('links to call, directions and the branch page', async () => {
    const { all } = await render(BranchCardComponent, { branch });
    const hrefs = all<HTMLAnchorElement>('a').map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('/branches/hazratganj-lucknow');
    expect(hrefs).toContain('tel:+910000010801');
    expect(hrefs).toContain('https://www.google.com/maps/dir/?api=1&destination=26.85,80.94');
  });

  it('labels a clinic without an emergency badge', async () => {
    const { host } = await render(BranchCardComponent, {
      branch: { ...branch, type: 'clinic', emergency: false },
    });
    expect(host.textContent).toContain('Clinic');
    expect(host.querySelector('.badge--danger')).toBeNull();
  });
});

describe('SpecialityCardComponent', () => {
  it('shows the name and summary and links to the detail page', async () => {
    const { text, host } = await render(SpecialityCardComponent, { speciality: cardiology });
    expect(text('.card__title')).toBe('Cardiology');
    expect(text('.speciality-card__summary')).toBe('Heart care.');
    expect(host.querySelector('a')?.getAttribute('href')).toBe('/specialities/cardiology');
  });
});

describe('TestimonialCardComponent', () => {
  const testimonial: Testimonial = {
    id: 't1',
    name: 'Ramesh K.',
    city: 'Lucknow',
    rating: 4,
    quote: 'Great care.',
  };

  it('shows quote, name, city, speciality and an accessible star rating', async () => {
    const { text, host, all } = await render(TestimonialCardComponent, {
      testimonial,
      specialityName: 'Cardiology',
    });
    expect(text('blockquote')).toBe('Great care.');
    expect(host.textContent).toContain('Ramesh K.');
    expect(text('.testimonial-card__meta')).toBe('Lucknow · Cardiology');
    expect(host.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('4 out of 5 stars');
    expect(all('.is-on')).toHaveLength(4);
  });
});

describe('ArticleCardComponent', () => {
  const article: ArticleMeta = {
    slug: 'stroke',
    title: 'Stroke signs',
    excerpt: 'Act fast.',
    date: '2026-11-02',
    author: 'dr-x',
    tags: ['Brain', 'Emergency', 'Extra'],
    readingMinutes: 3,
  };

  it('shows up to two tags, title, author, date and reading time', async () => {
    const { all, host, text } = await render(ArticleCardComponent, {
      article,
      authorName: 'Dr. X',
    });
    expect(all('.badge').map((b) => b.textContent?.trim())).toEqual(['Brain', 'Emergency']);
    expect(text('.card__title')).toBe('Stroke signs');
    expect(text('.article-card__meta')).toContain('Dr. X');
    expect(text('.article-card__meta')).toContain('2 Nov 2026');
    expect(text('.article-card__meta')).toContain('3 min read');
    expect(host.querySelector('a')?.getAttribute('href')).toBe('/blog/stroke');
  });
});
