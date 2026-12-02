import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  contentChildren,
  inject,
  input,
  model,
  viewChildren,
} from '@angular/core';

let nextId = 0;

/**
 * Accessible tabs (WAI-ARIA pattern: arrow keys, Home / End, roving focus).
 *
 *   <app-tabs label="Hospitals by city">
 *     <app-tab label="Lucknow">…</app-tab>
 *     <app-tab label="Kanpur">…</app-tab>
 *   </app-tabs>
 */
@Component({
  selector: 'app-tab',
  template: `<ng-content />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'tabpanel',
    tabindex: '0',
    '[id]': 'panelId',
    '[attr.aria-labelledby]': 'tabId',
    '[hidden]': '!isActive()',
  },
})
export class TabComponent {
  readonly label = input.required<string>();
  readonly tabId = `tab-${nextId}`;
  readonly panelId = `tabpanel-${nextId++}`;

  private readonly tabs = inject(TabsComponent);
  protected readonly isActive = computed(() => this.tabs.activeTab() === this);
}

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.component.html',
  styleUrl: './tabs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabsComponent {
  /** Accessible name of the tab list. */
  readonly label = input.required<string>();
  /** Index of the open tab; supports two-way binding [(selectedIndex)]. */
  readonly selectedIndex = model(0);

  readonly tabs = contentChildren(TabComponent);
  readonly activeTab = computed(() => this.tabs()[this.selectedIndex()] ?? this.tabs()[0]);
  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('tabButton');

  protected select(index: number): void {
    this.selectedIndex.set(index);
  }

  protected onKeydown(event: KeyboardEvent, index: number): void {
    const count = this.tabs().length;
    const targets: Record<string, number> = {
      ArrowRight: (index + 1) % count,
      ArrowLeft: (index - 1 + count) % count,
      Home: 0,
      End: count - 1,
    };
    const target = targets[event.key];
    if (target === undefined) {
      return;
    }
    event.preventDefault();
    this.select(target);
    this.buttons()[target]?.nativeElement.focus();
  }
}
