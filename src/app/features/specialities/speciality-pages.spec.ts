import { render } from '@testing/render';
import { SpecialityDetailPageComponent } from './speciality-detail-page.component';
import { SpecialityListPageComponent } from './speciality-list-page.component';

describe('SpecialityListPageComponent', () => {
  async function setup() {
    const rendered = await render(SpecialityListPageComponent);
    const input = rendered.host.querySelector<HTMLInputElement>('input[type="search"]')!;
    return { ...rendered, input };
  }

  it('lists all 20 specialities', async () => {
    const { all, text } = await setup();
    expect(all('app-speciality-card')).toHaveLength(20);
    expect(text('.specialities__count')).toBe('20 specialities');
  });

  it('filters by category', async () => {
    const { all, host, settle } = await setup();
    const diagnostics = Array.from(host.querySelectorAll<HTMLButtonElement>('.chip')).find(
      (c) => c.textContent?.trim() === 'Diagnostics',
    )!;
    diagnostics.click();
    await settle();
    expect(all('app-speciality-card .card__title').map((t) => t.textContent?.trim())).toEqual([
      'Radiology & Imaging',
      'Laboratory Medicine',
    ]);
  });

  it('finds specialities by name first, then by symptom', async () => {
    const { all, input, settle } = await setup();
    input.value = 'back pain';
    input.dispatchEvent(new Event('input'));
    await settle();
    const names = all('app-speciality-card .card__title').map((t) => t.textContent?.trim());
    expect(names).toContain('Orthopaedics & Joint Replacement');
    expect(names).toContain('Physiotherapy & Rehabilitation');
  });

  it('explains when nothing matches', async () => {
    const { input, settle, text } = await setup();
    input.value = 'xyzzy';
    input.dispatchEvent(new Event('input'));
    await settle();
    expect(text('.specialities__empty')).toContain('No speciality matches "xyzzy"');
  });
});

describe('SpecialityDetailPageComponent', () => {
  it('shows overview, conditions, procedures, doctors, locations and FAQs', async () => {
    const { text, all, host } = await render(SpecialityDetailPageComponent, { slug: 'cardiology' });
    expect(text('h1')).toBe('Cardiology & Cardiac Surgery');
    expect(all('.spec-list li').length).toBeGreaterThan(5);
    expect(all('#doctors app-doctor-card')).toHaveLength(2);
    expect(all('#locations app-branch-card').length).toBeGreaterThan(0);
    expect(all('#faqs details')).toHaveLength(2);
    expect(host.querySelector('img')?.getAttribute('alt')).toBe('ECG trace on a cardiac monitor');
  });

  it('suggests related specialities from the same category', async () => {
    const { all } = await render(SpecialityDetailPageComponent, { slug: 'radiology' });
    const related = all('app-speciality-card .card__title').map((t) => t.textContent?.trim());
    expect(related).toEqual(['Laboratory Medicine']);
  });

  it('shows "not found" for an unknown speciality', async () => {
    const { text } = await render(SpecialityDetailPageComponent, { slug: 'astrology' });
    expect(text('h1')).toBe("We couldn't find that speciality");
  });
});
