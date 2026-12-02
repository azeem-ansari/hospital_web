import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { ThemeConfig } from '@core/models/site-config.model';

export type ColorMode = 'light' | 'dark';

const STORAGE_KEY = 'color-mode';

/**
 * Applies brand colours, radius and fonts from the config as CSS variables,
 * and manages the light / dark colour mode.
 *
 * Brand variables are written on the server too, so prerendered pages already
 * have the right colours (no flash). The colour mode is restored before paint by
 * the small inline script in index.html.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly modeState = signal<ColorMode>('light');
  readonly mode = this.modeState.asReadonly();

  applyBrand(theme: ThemeConfig): void {
    const style = this.document.documentElement.style;
    style.setProperty('--brand-primary', theme.primary);
    style.setProperty('--brand-secondary', theme.secondary);
    style.setProperty('--brand-accent', theme.accent);
    style.setProperty('--radius', theme.radius);
    style.setProperty('--font-heading', `'${theme.fontHeading}', system-ui, sans-serif`);
    style.setProperty('--font-body', `'${theme.fontBody}', system-ui, sans-serif`);

    const themeColor = this.document.querySelector('meta[name="theme-color"]');
    themeColor?.setAttribute('content', theme.primary);
  }

  /** Reads the mode the inline script already applied. Browser only. */
  syncColorMode(): void {
    if (!this.isBrowser) {
      return;
    }
    const current = this.document.documentElement.getAttribute('data-theme');
    this.modeState.set(current === 'dark' ? 'dark' : 'light');
  }

  toggleColorMode(): void {
    this.setColorMode(this.modeState() === 'dark' ? 'light' : 'dark');
  }

  setColorMode(mode: ColorMode): void {
    this.modeState.set(mode);
    this.document.documentElement.setAttribute('data-theme', mode);
    if (this.isBrowser) {
      try {
        localStorage.setItem(STORAGE_KEY, mode);
      } catch {
        // Storage can be blocked (private mode); the choice then lasts for this visit only.
      }
    }
  }
}
