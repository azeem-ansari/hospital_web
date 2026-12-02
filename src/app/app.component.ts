import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { QuickActionsComponent } from '@core/layout/quick-actions/quick-actions.component';
import { SiteFooterComponent } from '@core/layout/site-footer/site-footer.component';
import { SiteHeaderComponent } from '@core/layout/site-header/site-header.component';

/** True when the deepest active route has `data: { focusMode: true }`. */
function isFocusMode(route: ActivatedRouteSnapshot): boolean {
  while (route.firstChild) route = route.firstChild;
  return !!route.data['focusMode'];
}

/**
 * Root layout: skip link, header, routed page, footer and quick actions.
 * Routes marked `focusMode` (e.g. the booking wizard) hide the floating quick actions
 * so nothing covers the form on small screens.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteHeaderComponent, SiteFooterComponent, QuickActionsComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.focus-mode]': 'focusMode()' },
})
export class AppComponent {
  private readonly router = inject(Router);
  protected readonly focusMode = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => isFocusMode(this.router.routerState.snapshot.root)),
    ),
    { initialValue: false },
  );
}
