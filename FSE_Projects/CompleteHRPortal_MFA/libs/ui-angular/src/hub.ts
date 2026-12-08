import { Component, Type, computed, inject } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { Host } from './host';
import { PageHeaderComponent } from './basics';
import { RecordWorkspaceComponent } from './record-workspace';

export interface HubTab {
  collection: string;
  label: string;
  module?: string;
  custom?: string;
}
export interface Hub {
  id: string;
  module: string;
  title: string;
  subtitle: string;
  tabs: HubTab[];
  custom?: Record<string, Type<unknown>>;
}

/** A module screen = tab strip over generic record workspaces (tab kept in ?tab=). Tabs with `custom` render a supplied component. */
@Component({
  selector: 'hrp-hub',
  standalone: true,
  imports: [MatTabsModule, PageHeaderComponent, RecordWorkspaceComponent, NgComponentOutlet],
  templateUrl: './hub.component.html',
})
export class HubComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private host = inject(Host);
  private data = toSignal(this.route.data, { initialValue: this.route.snapshot.data });
  private params = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  hub = computed(() => this.data()['hub'] as Hub);
  title = computed(() => this.host.t(`nav.${this.hub().id}`, this.hub().title));
  index = computed(() => {
    const t = this.params().get('tab');
    const i = this.hub().tabs.findIndex((x) => x.collection === t);
    return i < 0 ? 0 : i;
  });
  current = computed(() => this.hub().tabs[this.index()]);
  select(i: number) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab: this.hub().tabs[i].collection },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
