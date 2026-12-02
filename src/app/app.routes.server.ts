import { inject } from '@angular/core';
import { RenderMode, ServerRoute } from '@angular/ssr';
import { firstValueFrom } from 'rxjs';
import { ContentRepository } from '@core/content/content.repository';

/** Lists the slugs of a content collection so each detail page is prerendered. */
function slugsOf(
  load: (content: ContentRepository) => Promise<{ slug: string }[]>,
): () => Promise<Record<string, string>[]> {
  return async () => {
    const items = await load(inject(ContentRepository));
    return items.map((item) => ({ slug: item.slug }));
  };
}

/**
 * How each route is rendered at build time.
 * Prerender = turned into a static HTML file. Client = rendered in the browser only.
 * Detail pages list their slugs from content, so adding a doctor to doctors.json
 * creates /doctors/<slug>/index.html on the next build.
 */
export const serverRoutes: ServerRoute[] = [
  { path: 'dev/ui', renderMode: RenderMode.Client },
  {
    path: 'doctors/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: slugsOf((content) => firstValueFrom(content.getDoctors())),
  },
  {
    path: 'specialities/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: slugsOf((content) => firstValueFrom(content.getSpecialities())),
  },
  {
    path: 'branches/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: slugsOf((content) => firstValueFrom(content.getBranches())),
  },
  {
    path: 'blog/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: slugsOf((content) => firstValueFrom(content.getArticles())),
  },
  { path: '**', renderMode: RenderMode.Prerender },
];
