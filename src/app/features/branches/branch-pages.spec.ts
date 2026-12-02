import { render } from '@testing/render';
import { BranchDetailPageComponent } from './branch-detail-page.component';
import { BranchListPageComponent } from './branch-list-page.component';

describe('BranchListPageComponent', () => {
  it('summarises the network with correct singular / plural wording', async () => {
    const { text } = await render(BranchListPageComponent);
    expect(text('.lead')).toBe(
      '4 hospitals and 1 clinic across 3 cities, with 24 × 7 emergency care at our main hospitals.',
    );
  });

  it('filters locations by city', async () => {
    const { all, host, settle } = await render(BranchListPageComponent);
    expect(all('app-branch-card')).toHaveLength(5);
    const kanpur = Array.from(host.querySelectorAll<HTMLButtonElement>('.chip')).find(
      (c) => c.textContent?.trim() === 'Kanpur',
    )!;
    kanpur.click();
    await settle();
    expect(all('app-branch-card .branch-card__city').every((c) => c.textContent === 'Kanpur')).toBe(
      true,
    );
    expect(all('app-branch-card')).toHaveLength(2);
  });
});

describe('BranchDetailPageComponent', () => {
  it('shows contacts, facilities, specialities and the doctors who practise there', async () => {
    const { text, all, host } = await render(BranchDetailPageComponent, {
      slug: 'gomti-nagar-lucknow',
    });
    expect(text('h1')).toBe('Speciality Clinic, Gomti Nagar');
    expect(host.querySelector('a[href^="tel:"]')?.getAttribute('href')).toBe('tel:+910000010802');
    expect(all('.facility-list li').length).toBe(6);
    expect(all('.speciality-links li').length).toBe(9);
    expect(all('app-doctor-card').length).toBeGreaterThan(5);
    expect(host.querySelector('.badge--danger')).toBeNull(); // clinic: no emergency
  });

  it('shows "not found" for an unknown location', async () => {
    const { text } = await render(BranchDetailPageComponent, { slug: 'mars' });
    expect(text('h1')).toBe("We couldn't find that location");
  });
});
