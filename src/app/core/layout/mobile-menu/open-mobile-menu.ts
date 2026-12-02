import { Injector } from '@angular/core';

/**
 * Opens the mobile menu drawer. The CDK dialog code and the menu itself are
 * loaded on first use, so they are not part of the initial page download.
 */
export async function openMobileMenu(injector: Injector): Promise<void> {
  const [{ Dialog }, { Overlay }, { MobileMenuComponent }] = await Promise.all([
    import('@angular/cdk/dialog'),
    import('@angular/cdk/overlay'),
    import('./mobile-menu.component'),
  ]);

  injector.get(Dialog).open(MobileMenuComponent, {
    panelClass: 'app-drawer',
    backdropClass: 'app-backdrop',
    width: 'min(420px, 100vw)',
    height: '100dvh',
    positionStrategy: injector.get(Overlay).position().global().right('0').top('0'),
    ariaLabel: 'Site menu',
    autoFocus: 'first-tabbable',
    restoreFocus: true,
  });
}
