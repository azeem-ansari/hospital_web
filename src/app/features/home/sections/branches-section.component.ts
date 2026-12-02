import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Branch, HomeSection } from '@core/models/content.models';
import { BranchCardComponent } from '@shared/cards/branch-card/branch-card.component';
import { ButtonDirective } from '@shared/directives/button.directive';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { SectionHeaderComponent } from '@shared/ui/section-header/section-header.component';
import { TabComponent, TabsComponent } from '@shared/ui/tabs/tabs.component';

/** Hospitals and clinics grouped by city in tabs. */
@Component({
  selector: 'app-branches-section',
  imports: [
    RouterLink,
    BranchCardComponent,
    ButtonDirective,
    IconComponent,
    SectionHeaderComponent,
    TabsComponent,
    TabComponent,
  ],
  template: `
    @let s = section();
    <section class="section" aria-labelledby="branches-title">
      <div class="container">
        <app-section-header
          titleId="branches-title"
          [eyebrow]="s.eyebrow ?? ''"
          [title]="s.title ?? ''"
          [subtitle]="s.subtitle ?? ''"
        >
          <a appButton variant="outline" routerLink="/branches">
            All locations
            <app-icon class="btn__arrow" name="arrow-right" size="18" />
          </a>
        </app-section-header>
        <app-tabs label="Hospitals by city">
          @for (group of byCity(); track group.city) {
            <app-tab [label]="group.city + ' (' + group.branches.length + ')'">
              <div class="grid grid--3">
                @for (branch of group.branches; track branch.slug) {
                  <app-branch-card [branch]="branch" />
                }
              </div>
            </app-tab>
          }
        </app-tabs>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BranchesSectionComponent {
  readonly section = input.required<HomeSection>();
  readonly branches = input.required<Branch[]>();

  protected readonly byCity = computed(() => {
    const groups = new Map<string, Branch[]>();
    for (const branch of this.branches()) {
      groups.set(branch.city, [...(groups.get(branch.city) ?? []), branch]);
    }
    return [...groups.entries()].map(([city, branches]) => ({ city, branches }));
  });
}
