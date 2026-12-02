import { Routes } from '@angular/router';

export const BRANCH_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./branch-list-page.component').then((m) => m.BranchListPageComponent),
  },
  {
    path: ':slug',
    loadComponent: () =>
      import('./branch-detail-page.component').then((m) => m.BranchDetailPageComponent),
  },
];
