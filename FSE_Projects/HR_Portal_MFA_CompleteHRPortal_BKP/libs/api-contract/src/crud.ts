import type { FieldDef } from './catalog';

/** Declarative description of a typed (non-generic) backend resource page: list + create/edit/delete + row actions. */
export interface CrudColumn<T = any> {
  key: string;
  header: string;
  value?: (row: T) => string | number | null | undefined;
  type?: 'text' | 'status' | 'bool' | 'money' | 'date';
}
export interface CrudRowAction<T = any> {
  label: string;
  icon?: string;
  danger?: boolean;
  show?: (row: T) => boolean;
  /** return a message to toast on success */
  run: (row: T) => Promise<string | void> | string | void;
  confirm?: string;
}
export interface CrudConfig<T = any> {
  title: string;
  subtitle?: string;
  singular: string;
  /** GET list; paged => Spring Page ({content}), otherwise a plain array */
  list: { path: string; query?: Record<string, any>; paged?: boolean; searchParam?: string };
  idKey?: string;
  columns: CrudColumn<T>[];
  fields: FieldDef[];
  toForm?: (row: T) => Record<string, any>;
  toPayload?: (values: Record<string, any>, row?: T) => any;
  create?: { path: string };
  update?: { path: (row: T) => string; method?: 'PUT' | 'PATCH' };
  remove?: { path: (row: T) => string };
  rowActions?: CrudRowAction<T>[];
  /** false hides every mutating control (read-only for this user) */
  canWrite?: boolean;
  hideHeader?: boolean;
  emptyHint?: string;
}
