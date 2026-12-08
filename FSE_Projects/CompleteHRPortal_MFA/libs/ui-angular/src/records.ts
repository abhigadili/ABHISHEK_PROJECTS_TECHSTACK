import { Injectable, inject } from '@angular/core';
import type {
  CollectionInfo,
  Page,
  RecordAttachment,
  RecordComment,
  RecordInput,
  RecordQuery,
  RecordStats,
  RecordView,
} from '@hrp/api-contract';
import { Api } from './api';

/** Angular client of the generic workflow-record API (`/api/v1/{module}/{collection}`). */
@Injectable({ providedIn: 'root' })
export class Records {
  private api = inject(Api);
  private b = (m: string) => `/api/v1/${m}`;
  collections = (m: string) => this.api.get<CollectionInfo[]>(`${this.b(m)}/collections`);
  list = (m: string, c: string, q: RecordQuery = {}) =>
    this.api.get<Page<RecordView>>(`${this.b(m)}/${c}`, q as Record<string, any>);
  get = (m: string, c: string, id: string) => this.api.get<RecordView>(`${this.b(m)}/${c}/${id}`);
  create = (m: string, c: string, body: RecordInput) => this.api.post<RecordView>(`${this.b(m)}/${c}`, body);
  update = (m: string, c: string, id: string, body: Partial<RecordInput>) =>
    this.api.put<RecordView>(`${this.b(m)}/${c}/${id}`, body);
  remove = (m: string, c: string, id: string) => this.api.del<void>(`${this.b(m)}/${c}/${id}`);
  transition = (m: string, c: string, id: string, to: string, comment?: string) =>
    this.api.post<RecordView>(`${this.b(m)}/${c}/${id}/transition`, { to, comment });
  timeline = (m: string, c: string, id: string) => this.api.get<RecordComment[]>(`${this.b(m)}/${c}/${id}/comments`);
  comment = (m: string, c: string, id: string, body: string) =>
    this.api.post<RecordComment>(`${this.b(m)}/${c}/${id}/comments`, { body });
  attachments = (m: string, c: string, id: string) =>
    this.api.get<RecordAttachment[]>(`${this.b(m)}/${c}/${id}/attachments`);
  attach = (m: string, c: string, id: string, file: File) => {
    const f = new FormData();
    f.append('file', file);
    return this.api.upload<RecordAttachment>(`${this.b(m)}/${c}/${id}/attachments`, f);
  };
  download = (m: string, c: string, id: string, a: string) => this.api.blob(`${this.b(m)}/${c}/${id}/attachments/${a}`);
  stats = (m: string, c: string) => this.api.get<RecordStats>(`${this.b(m)}/${c}/stats`);
}
