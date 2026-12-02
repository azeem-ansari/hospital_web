import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export interface AccordionItem {
  title: string;
  body: string;
}

let nextId = 0;

/**
 * FAQ-style accordion using native <details>, so it works without JavaScript and
 * with every screen reader. Only one item is open at a time (shared `name`).
 * Styles: .accordion in src/styles/_components.scss.
 */
@Component({
  selector: 'app-accordion',
  template: `
    <div class="accordion">
      @for (item of items(); track item.title; let first = $first) {
        <details [attr.name]="groupName" [open]="openFirst() && first">
          <summary>{{ item.title }}</summary>
          <div class="accordion__panel">
            <p>{{ item.body }}</p>
          </div>
        </details>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccordionComponent {
  readonly items = input.required<AccordionItem[]>();
  readonly openFirst = input(false);
  protected readonly groupName = `accordion-${nextId++}`;
}
