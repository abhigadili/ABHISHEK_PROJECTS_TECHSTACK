import type { Http } from '@hrp/session';

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface RecordView {
  id: string;
  module: string;
  collection: string;
  refCode: string;
  title: string;
  status: string;
  ownerEmployeeId?: string;
  ownerName?: string;
  assigneeEmployeeId?: string;
  category?: string;
  priority?: string;
  amount?: number;
  dueDate?: string;
  data: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  canEdit: boolean;
  nextStatuses: string[];
}

export interface RecordInput {
  title: string;
  category?: string | null;
  priority?: string | null;
  amount?: number | null;
  dueDate?: string | null;
  status?: string | null;
  ownerEmployeeId?: string | null;
  ownerName?: string | null;
  assigneeEmployeeId?: string | null;
  data?: Record<string, any>;
}

export interface CollectionInfo {
  name: string;
  label: string;
  statuses: string[];
  initialStatus: string;
  canViewAll: boolean;
  canManage: boolean;
  selfCreate: boolean;
  transitions: string[];
}

export interface RecordComment {
  id: string;
  authorName: string;
  authorEmployeeId?: string;
  kind: 'COMMENT' | 'STATUS';
  body: string;
  createdAt: string;
}

export interface RecordAttachment {
  id: string;
  fileName: string;
  contentType?: string;
  sizeBytes: number;
  createdAt: string;
}

export interface RecordStats {
  total: number;
  totalAmount: number;
  byStatus: { status: string; count: number; amount: number }[];
  byMonth: { key: string; count: number; amount: number }[];
  byCategory: { key: string; count: number; amount: number }[];
}

export interface RecordQuery {
  q?: string;
  status?: string;
  scope?: 'mine' | 'assigned' | 'all';
  category?: string;
  ownerId?: string;
  assigneeId?: string;
  page?: number;
  size?: number;
  sort?: string;
}

/** Framework-agnostic client of the generic workflow-record API. */
export function recordsApi(http: Http, module: string) {
  const base = `/api/v1/${module}`;
  return {
    collections: () => http.get<CollectionInfo[]>(`${base}/collections`),
    list: (c: string, q: RecordQuery = {}) => http.get<Page<RecordView>>(`${base}/${c}`, q as any),
    get: (c: string, id: string) => http.get<RecordView>(`${base}/${c}/${id}`),
    create: (c: string, body: RecordInput) => http.post<RecordView>(`${base}/${c}`, body),
    update: (c: string, id: string, body: Partial<RecordInput>) => http.put<RecordView>(`${base}/${c}/${id}`, body),
    remove: (c: string, id: string) => http.del<void>(`${base}/${c}/${id}`),
    transition: (c: string, id: string, to: string, comment?: string) =>
      http.post<RecordView>(`${base}/${c}/${id}/transition`, { to, comment }),
    timeline: (c: string, id: string) => http.get<RecordComment[]>(`${base}/${c}/${id}/comments`),
    comment: (c: string, id: string, body: string) => http.post<RecordComment>(`${base}/${c}/${id}/comments`, { body }),
    attachments: (c: string, id: string) => http.get<RecordAttachment[]>(`${base}/${c}/${id}/attachments`),
    attach: (c: string, id: string, file: File) => {
      const f = new FormData();
      f.append('file', file);
      return http.upload<RecordAttachment>(`${base}/${c}/${id}/attachments`, f);
    },
    download: (c: string, id: string, attId: string) => http.blob(`${base}/${c}/${id}/attachments/${attId}`),
    stats: (c: string) => http.get<RecordStats>(`${base}/${c}/stats`),
  };
}
export type RecordsApi = ReturnType<typeof recordsApi>;

/** Keys of form fields that should span the full row: explicit `full`/richtext fields, plus the last field of a run when the run has an odd count (so a 2-column form never leaves an empty cell). */
export function fullRowKeys(fields: { key: string; full?: boolean; type?: string }[]): Set<string> {
  const out = new Set<string>();
  let run: string[] = [];
  const flush = () => {
    if (run.length % 2 === 1) out.add(run[run.length - 1]);
    run = [];
  };
  for (const f of fields) {
    if (f.full || f.type === 'richtext' || f.type === 'tags' || f.type === 'multiselect') {
      out.add(f.key);
      flush();
    } else run.push(f.key);
  }
  flush();
  return out;
}
