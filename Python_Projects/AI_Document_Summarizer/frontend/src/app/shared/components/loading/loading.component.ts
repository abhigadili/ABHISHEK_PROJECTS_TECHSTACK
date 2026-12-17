import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { LoadingService } from '../../../core/services/loading.service';

/** Thin indeterminate bar pinned to the top of the page while HTTP requests are running. */
@Component({
  selector: 'app-loading',
  imports: [MatProgressBarModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@if (loading.loading()) { <mat-progress-bar class="bar" mode="indeterminate" /> }`,
  styles: `.bar { position: fixed; top: 0; left: 0; right: 0; z-index: 2000; height: 3px; }`,
})
export class LoadingComponent {
  protected readonly loading = inject(LoadingService);
}
