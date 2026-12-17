import { Injectable, inject } from '@angular/core';
import { Observable, map, switchMap, takeWhile, timer } from 'rxjs';

import { DownloadFormat, GenerateRequest, OptionCatalog, Page, Summary, SummaryOptions } from '../../shared/models/models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class SummarizationService {
  private readonly api = inject(ApiService);

  options(): Observable<OptionCatalog> { return this.api.get<OptionCatalog>('/summaries/options'); }
  generate(request: GenerateRequest): Observable<Summary> { return this.api.post<Summary>('/summaries/generate', request); }
  get(id: number): Observable<Summary> { return this.api.get<Summary>(`/summaries/${id}`); }
  regenerate(id: number, overrides: Partial<SummaryOptions> = {}): Observable<Summary> { return this.api.post<Summary>(`/summaries/${id}/regenerate`, overrides); }
  remove(id: number): Observable<void> { return this.api.delete(`/summaries/${id}`); }

  list(params: { document_id?: number; status?: string; skip?: number; limit?: number } = {}): Observable<Page<Summary>> {
    return this.api.get<Page<Summary>>('/summaries', params);
  }

  /**
   * Generation runs in a backend background job, so we poll. Emits every status update and completes right after the
   * first 'completed' / 'failed' emission (takeWhile inclusive). Unsubscribing (e.g. leaving the page) stops the polling.
   */
  watch(id: number, intervalMs = 1500): Observable<Summary> {
    return timer(0, intervalMs).pipe(
      switchMap(() => this.api.get<Summary>(`/summaries/${id}`, undefined, { 'X-Silent': '1' })),
      takeWhile((s) => s.processing_status === 'pending' || s.processing_status === 'processing', true),
    );
  }

  /** Downloads a summary file and triggers the browser's "save as". */
  download(id: number, format: DownloadFormat): Observable<string> {
    return this.api.blob(`/summaries/${id}/download/${format}`).pipe(
      map((response) => {
        const disposition = response.headers.get('Content-Disposition') ?? '';
        const name = /filename\*=UTF-8''([^;]+)/.exec(disposition)?.[1];
        const filename = name ? decodeURIComponent(name) : `summary_${id}.${format}`;
        const url = URL.createObjectURL(response.body as Blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
        return filename;
      }),
    );
  }
}
