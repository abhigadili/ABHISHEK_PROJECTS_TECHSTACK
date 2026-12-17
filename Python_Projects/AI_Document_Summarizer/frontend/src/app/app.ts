import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { LoadingComponent } from './shared/components/loading/loading.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LoadingComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-loading /><router-outlet />`,
})
export class App {}
