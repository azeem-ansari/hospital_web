import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { Doctor, Speciality } from '@core/models/content.models';
import { JsonContentRepository } from './json-content.repository';

const speciality = (slug: string, name: string, order?: number) =>
  ({ slug, name, order }) as Speciality;
const doctor = (slug: string, experienceYears: number, featured = false) =>
  ({ slug, name: slug, experienceYears, featured }) as Doctor;

describe('JsonContentRepository', () => {
  let repo: JsonContentRepository;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [JsonContentRepository, provideHttpClient(), provideHttpClientTesting()],
    });
    repo = TestBed.inject(JsonContentRepository);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sorts specialities by order, then name', async () => {
    const result = firstValueFrom(repo.getSpecialities());
    http
      .expectOne('content/specialities.json')
      .flush([speciality('b', 'Beta'), speciality('a', 'Alpha'), speciality('z', 'Zeta', 1)]);
    expect((await result).map((s) => s.slug)).toEqual(['z', 'a', 'b']);
  });

  it('puts featured and more experienced doctors first', async () => {
    const result = firstValueFrom(repo.getDoctors());
    http
      .expectOne('content/doctors.json')
      .flush([doctor('junior', 5), doctor('senior', 25), doctor('featured', 10, true)]);
    expect((await result).map((d) => d.slug)).toEqual(['featured', 'senior', 'junior']);
  });

  it('fetches each file only once', async () => {
    const first = firstValueFrom(repo.getSpeciality('a'));
    const second = firstValueFrom(repo.getSpeciality('missing'));
    http.expectOne('content/specialities.json').flush([speciality('a', 'Alpha')]);
    expect((await first)?.name).toBe('Alpha');
    expect(await second).toBeUndefined();
  });
});
