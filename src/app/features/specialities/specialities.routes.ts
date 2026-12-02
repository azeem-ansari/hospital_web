import { Routes } from '@angular/router';

export const SPECIALITY_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./speciality-list-page.component').then((m) => m.SpecialityListPageComponent),
  },
  {
    path: ':slug',
    loadComponent: () =>
      import('./speciality-detail-page.component').then((m) => m.SpecialityDetailPageComponent),
  },
];
