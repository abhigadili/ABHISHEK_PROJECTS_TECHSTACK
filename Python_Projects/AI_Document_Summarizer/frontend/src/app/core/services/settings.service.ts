import { Injectable, effect, signal } from '@angular/core';

import { IncludeOption, SummaryLength, SummaryStyle, SummaryType } from '../../shared/models/models';

export interface UserSettings {
  summaryType: SummaryType;
  summaryLength: SummaryLength;
  customWordCount: number;
  style: SummaryStyle;
  include: IncludeOption[];
}

const KEY = 'docsum.settings';
const DEFAULTS: UserSettings = { summaryType: 'short', summaryLength: 'medium', customWordCount: 300, style: 'professional', include: ['keywords'] };

/** User preferences (default summary options), persisted in localStorage. */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  readonly settings = signal<UserSettings>(this.load());

  constructor() {
    effect(() => localStorage.setItem(KEY, JSON.stringify(this.settings())));
  }

  update(patch: Partial<UserSettings>): void { this.settings.update((s) => ({ ...s, ...patch })); }
  reset(): void { this.settings.set({ ...DEFAULTS }); }

  private load(): UserSettings {
    try {
      return { ...DEFAULTS, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<UserSettings>) };
    } catch {
      return { ...DEFAULTS };
    }
  }
}
