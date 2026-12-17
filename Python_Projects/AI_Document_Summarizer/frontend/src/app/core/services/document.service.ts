import { HttpEventType } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, filter } from 'rxjs';

import { Dashboard, DocumentFilters, DocumentItem, ExtractionResult, Page, Preview, UploadEvent } from '../../shared/models/models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class DocumentService {
  private readonly api = inject(ApiService);

  /** Uploads one file; emits progress percentages and finally the created document. */
  upload(file: File): Observable<UploadEvent> {
    const form = new FormData();
    form.append('file', file, file.name);
    return this.api.upload<DocumentItem>('/documents/upload', form).pipe(
      map((event): UploadEvent | null => {
        if (event.type === HttpEventType.UploadProgress) {
          return { kind: 'progress', percent: event.total ? Math.round((100 * event.loaded) / event.total) : 0 };
        }
        if (event.type === HttpEventType.Response) return { kind: 'done', document: event.body as DocumentItem };
        return null;
      }),
      filter((e): e is UploadEvent => e !== null),
    );
  }

  list(filters: DocumentFilters = {}): Observable<Page<DocumentItem>> {
    return this.api.get<Page<DocumentItem>>('/documents', { ...filters });
  }

  get(id: number): Observable<DocumentItem> { return this.api.get<DocumentItem>(`/documents/${id}`); }
  remove(id: number): Observable<void> { return this.api.delete(`/documents/${id}`); }
  extract(id: number): Observable<ExtractionResult> { return this.api.post<ExtractionResult>(`/documents/${id}/extract`); }

  preview(id: number, page: number, pageSize: number): Observable<Preview> {
    return this.api.get<Preview>(`/documents/${id}/preview`, { page, page_size: pageSize });
  }

  dashboard(): Observable<Dashboard> { return this.api.get<Dashboard>('/history/dashboard'); }
}

