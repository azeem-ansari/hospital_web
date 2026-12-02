import { LowerCasePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { filter } from 'rxjs';
import { SiteConfigService } from '@core/config/site-config.service';
import { ThemeService } from '@core/config/theme.service';
import { NavItem } from '@core/models/site-config.model';
import { ButtonDirective } from '@shared/directives/button.directive';
import { TelHrefPipe } from '@shared/pipes/contact-links.pipe';
import { LogoComponent } from '@shared/ui/logo/logo.component';
import { openMobileMenu } from '../mobile-menu/open-mobile-menu';
import { openSearch } from '../search-dialog/open-search';
import { NavigationService } from '../navigation.service';

/**
 * Site header: utility bar (emergency and appointment numbers), logo,
 * desktop navigation with dropdown / mega menus, and the mobile menu trigger.
 * The utility bar scrolls away; the main bar stays pinned and shrinks.
 */
@Component({
  selector: 'app-site-header',
  imports: [
    LowerCasePipe,
    RouterLink,
    RouterLinkActive,
    IconComponent,
    ButtonDirective,
    TelHrefPipe,
    LogoComponent,
  ],
  templateUrl: './site-header.component.html',
  styleUrl: './site-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.is-scrolled]': 'scrolled()',
    '(window:scroll)': 'onWindowScroll()',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'closeMenus()',
    '(document:keydown)': 'onShortcut($event)',
  },
})
export class SiteHeaderComponent {
  private readonly siteConfig = inject(SiteConfigService);
  private readonly theme = inject(ThemeService);
  private readonly navigation = inject(NavigationService);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly brand = this.siteConfig.brand;
  protected readonly contact = this.siteConfig.contact;
  protected readonly links = this.siteConfig.links;
  protected readonly features = this.siteConfig.features;
  protected readonly menu = this.navigation.mainMenu;
  protected readonly colorMode = this.theme.mode;

  protected readonly scrolled = signal(false);
  protected readonly openIndex = signal<number | null>(null);
  protected readonly hasDropdown = (item: NavItem) => !!item.children?.length;
  protected readonly isMega = (item: NavItem) => !!item.source && (item.children?.length ?? 0) > 6;
  protected readonly themeLabel = computed(() =>
    this.colorMode() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode',
  );

  constructor() {
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe(() => this.closeMenus());
  }

  /** True while a dropdown is open only because the pointer is over it. */
  private openedByHover = false;

  /** Click / Enter / Space on a menu button. A click right after hovering keeps it open. */
  protected toggle(index: number): void {
    if (this.openIndex() === index && !this.openedByHover) {
      this.closeMenus();
    } else {
      this.openIndex.set(index);
    }
    this.openedByHover = false;
  }

  protected openOnHover(index: number): void {
    if (this.openIndex() !== index) {
      this.openedByHover = true;
      this.openIndex.set(index);
    }
  }

  protected closeMenus(): void {
    this.openedByHover = false;
    this.openIndex.set(null);
  }

  protected toggleColorMode(): void {
    this.theme.toggleColorMode();
  }

  protected openMobileMenu(): void {
    void openMobileMenu(this.injector);
  }

  protected openSearch(): void {
    this.closeMenus();
    void openSearch(this.injector);
  }

  /** Ctrl + K (Windows / Linux) or ⌘ + K (Mac) opens search from anywhere. */
  protected onShortcut(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.openSearch();
    }
  }

  protected onWindowScroll(): void {
    this.scrolled.set(window.scrollY > 24);
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (this.openIndex() !== null && !this.host.nativeElement.contains(event.target as Node)) {
      this.closeMenus();
    }
  }
}
