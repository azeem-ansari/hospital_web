import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { render } from '@testing/render';
import { DoctorListPageComponent } from './doctor-list-page.component';
import { DoctorProfilePageComponent } from './doctor-profile-page.component';

describe('DoctorListPageComponent', () => {
  it('lists the first 12 of 24 doctors and offers "show more"', async () => {
    const { all, text, host, settle } = await render(DoctorListPageComponent);
    expect(text('.directory__count')).toBe('Showing 12 of 24 doctors');
    expect(all('app-doctor-card')).toHaveLength(12);
    host.querySelector<HTMLButtonElement>('.directory__more button')!.click();
    await settle();
    expect(all('app-doctor-card')).toHaveLength(24);
  });

  it('applies filters from the URL and shows them as removable chips', async () => {
    const { text, all } = await render(DoctorListPageComponent, {
      speciality: 'cardiology',
      day: 'sat',
    });
    expect(text('.directory__count')).toBe('Showing 2 of 2 doctors');
    expect(all('.directory__chips .chip').map((c) => c.textContent?.trim())).toEqual([
      'Cardiology & Cardiac Surgery',
      'Available Sat',
    ]);
  });

  it('ignores invalid values in the URL', async () => {
    const { text } = await render(DoctorListPageComponent, { gender: 'robot', day: 'someday' });
    expect(text('.directory__count')).toBe('Showing 12 of 24 doctors');
  });

  it('writes a new filter to the URL', async () => {
    const { host } = await render(DoctorListPageComponent);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    host.querySelector<HTMLButtonElement>('.directory__days .chip')!.click();
    expect(navigate).toHaveBeenCalledWith([], {
      queryParams: { day: 'mon' },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  });

  it('shows a helpful empty state when nothing matches', async () => {
    const { text } = await render(DoctorListPageComponent, { q: 'no-such-doctor' });
    expect(text('.directory__empty h2')).toBe('No doctors match these filters');
  });

  it('sets the page title', async () => {
    await render(DoctorListPageComponent);
    expect(TestBed.inject(Title).getTitle()).toContain('Find a doctor');
  });
});

describe('DoctorProfilePageComponent', () => {
  it('shows qualifications, OPD timings and booking links', async () => {
    const { text, all, host } = await render(DoctorProfilePageComponent, {
      slug: 'dr-arvind-mehrotra',
    });
    expect(text('h1')).toBe('Dr. Arvind Mehrotra');
    expect(text('.profile-card__qualifications')).toContain('DM (Cardiology)');
    const timings = all('.timings__item');
    expect(timings).toHaveLength(2);
    expect(timings[0].textContent).toContain('Mon – Fri');
    expect(timings[0].textContent).toContain('10 am – 2 pm');
    const book = host.querySelector<HTMLAnchorElement>('.profile-card a[href*="appointment"]');
    expect(book?.getAttribute('href')).toBe('/appointment?doctor=dr-arvind-mehrotra');
    expect(TestBed.inject(Title).getTitle()).toContain('Dr. Arvind Mehrotra');
  });

  it('suggests other doctors from the same speciality', async () => {
    const { all } = await render(DoctorProfilePageComponent, { slug: 'dr-arvind-mehrotra' });
    const related = all('app-doctor-card .card__title').map((t) => t.textContent?.trim());
    expect(related).toEqual(['Dr. Sunita Rao']);
  });

  it('shows "not found" for an unknown doctor', async () => {
    const { text } = await render(DoctorProfilePageComponent, { slug: 'dr-nobody' });
    expect(text('h1')).toBe("We couldn't find that doctor");
  });
});
