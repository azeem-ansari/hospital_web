import { Routes } from '@angular/router';

export const BLOG_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./blog-list-page.component').then((m) => m.BlogListPageComponent),
  },
  {
    path: ':slug',
    loadComponent: () => import('./article-page.component').then((m) => m.ArticlePageComponent),
  },
];
