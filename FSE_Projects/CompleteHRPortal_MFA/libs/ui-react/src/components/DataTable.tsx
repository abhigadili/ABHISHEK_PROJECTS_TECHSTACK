import { type ReactNode } from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import TableSortLabel from '@mui/material/TableSortLabel';
import { EmptyState, ErrorState, SkeletonRows } from './basics';
import { useT } from '../host';

export interface Column<T> {
  key: string;
  header: ReactNode;
  render?: (row: T) => ReactNode;
  sortable?: boolean;
  width?: number | string;
  align?: 'left' | 'right' | 'center';
  hidden?: boolean;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (r: T) => string;
  total?: number;
  page?: number;
  size?: number;
  onPage?: (p: number) => void;
  onSize?: (s: number) => void;
  sort?: string; // "field,dir"
  onSort?: (s: string) => void;
  loading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  onRowClick?: (r: T) => void;
  emptyTitle?: string;
  emptyHint?: string;
  dense?: boolean;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  total,
  page = 0,
  size = 20,
  onPage,
  onSize,
  sort,
  onSort,
  loading,
  error,
  onRetry,
  onRowClick,
  emptyTitle,
  emptyHint,
  dense,
}: DataTableProps<T>) {
  const t = useT();
  const [sField, sDir] = (sort || '').split(',');
  const cols = columns.filter((c) => !c.hidden);
  if (error) return <ErrorState error={error} onRetry={onRetry} />;
  if (loading && rows.length === 0) return <SkeletonRows />;
  if (!loading && rows.length === 0) return <EmptyState title={emptyTitle} hint={emptyHint} />;
  return (
    <div style={{ opacity: loading ? 0.6 : 1, transition: 'opacity .15s' }}>
      <TableContainer sx={{ maxHeight: 'calc(100vh - 280px)' }}>
        <Table stickyHeader size={dense ? 'small' : 'medium'}>
          <TableHead>
            <TableRow>
              {cols.map((c) => (
                <TableCell
                  key={c.key}
                  align={c.align}
                  sx={{ width: c.width, whiteSpace: 'nowrap' }}
                  sortDirection={sField === c.key ? (sDir as any) : false}
                >
                  {c.sortable && onSort ? (
                    <TableSortLabel
                      active={sField === c.key}
                      direction={sField === c.key && sDir === 'desc' ? 'desc' : 'asc'}
                      onClick={() => onSort(`${c.key},${sField === c.key && sDir === 'asc' ? 'desc' : 'asc'}`)}
                    >
                      {c.header}
                    </TableSortLabel>
                  ) : (
                    c.header
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((r) => (
              <TableRow
                key={rowKey(r)}
                hover
                sx={{ cursor: onRowClick ? 'pointer' : 'default' }}
                onClick={() => onRowClick?.(r)}
              >
                {cols.map((c) => (
                  <TableCell key={c.key} align={c.align}>
                    {c.render ? c.render(r) : String((r as any)[c.key] ?? '')}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {total !== undefined && onPage && (
        <TablePagination
          component="div"
          count={total}
          page={page}
          rowsPerPage={size}
          rowsPerPageOptions={[10, 20, 50, 100]}
          onPageChange={(_, p) => onPage(p)}
          onRowsPerPageChange={(e) => {
            onSize?.(Number(e.target.value));
            onPage(0);
          }}
          labelRowsPerPage={t('common.rows')}
        />
      )}
    </div>
  );
}
