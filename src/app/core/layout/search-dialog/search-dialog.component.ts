import { DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { SearchEntry, searchEntries } from '@core/search/search-index';
import { SearchService } from '@core/search/search.service';
import { IconComponent } from '@shared/ui/icon/icon.component';

const SUGGESTIONS = ['Cardiology', 'Knee pain', 'Health check', 'Paediatrics', 'Lucknow'];

/** Site-wide search (Ctrl / ⌘ + K). Accessible combobox: arrow keys, Enter, Escape. */
@Component({
  selector: 'app-search-dialog',
  imports: [IconComponent],
  templateUrl: './search-dialog.component.html',
  styleUrl: './search-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchDialogComponent {
  private readonly dialogRef = inject(DialogRef);
  private readonly router = inject(Router);
  private readonly entries = toSignal(inject(SearchService).entries$, { initialValue: [] });

  protected readonly suggestions = SUGGESTIONS;
  protected readonly query = signal('');
  protected readonly active = signal(0);
  protected readonly results = computed(() => searchEntries(this.entries(), this.query()));

  protected onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.active.set(0);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.results().length;
    if (!count) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.active.update((i) => (i + 1) % count);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.active.update((i) => (i - 1 + count) % count);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.open(this.results()[this.active()]);
    }
  }

  protected open(entry: SearchEntry): void {
    this.dialogRef.close();
    void this.router.navigateByUrl(entry.path);
  }

  protected close(): void {
    this.dialogRef.close();
  }
}
