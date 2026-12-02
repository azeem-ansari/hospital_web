import { Injectable, inject } from '@angular/core';
import { Observable, combineLatest, map, shareReplay } from 'rxjs';
import { Branch, Doctor, Speciality } from '@core/models/content.models';
import { ContentRepository } from './content.repository';

/** A doctor with the specialities and branches they belong to, ready for display. */
export interface DoctorView extends Doctor {
  specialityList: Speciality[];
  branchList: Branch[];
  /** Unique cities the doctor practises in. */
  cities: string[];
}

/** A branch with its specialities and the doctors who practise there. */
export interface BranchView extends Branch {
  specialityList: Speciality[];
  doctorCount: number;
}

/**
 * Joins content files by slug so pages don't have to: doctors get their speciality
 * and branch records, branches get their specialities and doctor counts.
 */
@Injectable({ providedIn: 'root' })
export class DirectoryService {
  private readonly content = inject(ContentRepository);

  private readonly lookups$ = combineLatest([
    this.content.getSpecialities(),
    this.content.getBranches(),
  ]).pipe(
    map(([specialities, branches]) => ({
      specialities: new Map(specialities.map((s) => [s.slug, s])),
      branches: new Map(branches.map((b) => [b.slug, b])),
    })),
  );

  readonly doctors$: Observable<DoctorView[]> = combineLatest([
    this.content.getDoctors(),
    this.lookups$,
  ]).pipe(
    map(([doctors, { specialities, branches }]) =>
      doctors.map((doctor) => {
        const branchList = doctor.branches.flatMap((slug) => branches.get(slug) ?? []);
        return {
          ...doctor,
          specialityList: doctor.specialities.flatMap((slug) => specialities.get(slug) ?? []),
          branchList,
          cities: [...new Set(branchList.map((b) => b.city))],
        };
      }),
    ),
    shareReplay(1),
  );

  readonly branches$: Observable<BranchView[]> = combineLatest([
    this.content.getBranches(),
    this.content.getDoctors(),
    this.lookups$,
  ]).pipe(
    map(([branches, doctors, { specialities }]) =>
      branches.map((branch) => ({
        ...branch,
        specialityList: branch.specialities.flatMap((slug) => specialities.get(slug) ?? []),
        doctorCount: doctors.filter((d) => d.branches.includes(branch.slug)).length,
      })),
    ),
    shareReplay(1),
  );

  doctor(slug: string): Observable<DoctorView | undefined> {
    return this.doctors$.pipe(map((doctors) => doctors.find((d) => d.slug === slug)));
  }

  doctorsForSpeciality(slug: string): Observable<DoctorView[]> {
    return this.doctors$.pipe(
      map((doctors) => doctors.filter((d) => d.specialities.includes(slug))),
    );
  }

  doctorsAtBranch(slug: string): Observable<DoctorView[]> {
    return this.doctors$.pipe(map((doctors) => doctors.filter((d) => d.branches.includes(slug))));
  }

  branch(slug: string): Observable<BranchView | undefined> {
    return this.branches$.pipe(map((branches) => branches.find((b) => b.slug === slug)));
  }
}
