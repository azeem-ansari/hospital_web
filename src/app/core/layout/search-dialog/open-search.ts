import { Injector } from '@angular/core';

/** Opens site search. The dialog code is downloaded the first time it is used. */
export async function openSearch(injector: Injector): Promise<void> {
  const [{ Dialog }, { Overlay }, { SearchDialogComponent }] = await Promise.all([
    import('@angular/cdk/dialog'),
    import('@angular/cdk/overlay'),
    import('./search-dialog.component'),
  ]);
  const dialog = injector.get(Dialog);
  if (dialog.openDialogs.some((d) => d.componentInstance instanceof SearchDialogComponent)) return;
  dialog.open(SearchDialogComponent, {
    panelClass: ['app-dialog', 'app-dialog--search'],
    backdropClass: 'app-backdrop',
    width: '640px',
    positionStrategy: injector.get(Overlay).position().global().top('8vh').centerHorizontally(),
    ariaLabel: 'Search',
    autoFocus: 'first-tabbable',
    restoreFocus: true,
  });
}
