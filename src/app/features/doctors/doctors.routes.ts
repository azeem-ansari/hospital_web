import { Routes } from '@angular/router';

export const DOCTOR_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./doctor-list-page.component').then((m) => m.DoctorListPageComponent),
  },
  {
    path: ':slug',
    loadComponent: () =>
      import('./doctor-profile-page.component').then((m) => m.DoctorProfilePageComponent),
  },
];
