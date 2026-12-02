import { isDevMode } from '@angular/core';
import { Routes } from '@angular/router';
import { featureEnabled } from '@core/config/feature.guard';

const infoPage = () =>
  import('@features/legal/info-page.component').then((m) => m.InfoPageComponent);

/**
 * Top-level routes. Every page is lazy-loaded so visitors only download
 * the code for the page they open. Titles are set per page by the SEO service.
 */
export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('@features/home/home-page.component').then((m) => m.HomePageComponent),
  },
  {
    path: 'specialities',
    loadChildren: () =>
      import('@features/specialities/specialities.routes').then((m) => m.SPECIALITY_ROUTES),
  },
  {
    path: 'doctors',
    loadChildren: () => import('@features/doctors/doctors.routes').then((m) => m.DOCTOR_ROUTES),
  },
  {
    path: 'branches',
    loadChildren: () => import('@features/branches/branches.routes').then((m) => m.BRANCH_ROUTES),
  },
  {
    path: 'packages',
    loadComponent: () =>
      import('@features/packages/package-list-page.component').then(
        (m) => m.PackageListPageComponent,
      ),
  },
  {
    path: 'appointment',
    // Hides the floating quick actions so nothing covers the form on phones.
    data: { focusMode: true },
    loadComponent: () =>
      import('@features/appointment/appointment-page.component').then(
        (m) => m.AppointmentPageComponent,
      ),
  },
  {
    path: 'about',
    loadComponent: () =>
      import('@features/about/about-page.component').then((m) => m.AboutPageComponent),
  },
  {
    path: 'blog',
    canMatch: [featureEnabled('blog')],
    loadChildren: () => import('@features/blog/blog.routes').then((m) => m.BLOG_ROUTES),
  },
  {
    path: 'careers',
    canMatch: [featureEnabled('careers')],
    loadComponent: () =>
      import('@features/careers/careers-page.component').then((m) => m.CareersPageComponent),
  },
  {
    path: 'contact',
    loadComponent: () =>
      import('@features/contact/contact-page.component').then((m) => m.ContactPageComponent),
  },
  // Markdown pages from public/content/pages/<slug>.md (slug arrives as a component input).
  { path: 'privacy', loadComponent: infoPage, data: { slug: 'privacy' } },
  { path: 'terms', loadComponent: infoPage, data: { slug: 'terms' } },
  { path: 'patient-rights', loadComponent: infoPage, data: { slug: 'patient-rights' } },
  {
    // Living style guide of every UI component. Only available in development builds.
    path: 'dev/ui',
    canMatch: [() => isDevMode()],
    loadComponent: () =>
      import('@features/dev-ui/ui-showcase-page.component').then((m) => m.UiShowcasePageComponent),
  },
  {
    path: '404',
    loadComponent: () =>
      import('@features/not-found/not-found-page.component').then((m) => m.NotFoundPageComponent),
  },
  {
    path: '**',
    loadComponent: () =>
      import('@features/not-found/not-found-page.component').then((m) => m.NotFoundPageComponent),
  },
];
