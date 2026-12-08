import * as React from 'react';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import { Chip } from '../Chip';
import { Avatar } from '../Avatar';
import { Button } from '../Button';
import { Tooltip } from '../Tooltip';
import { Download, Edit, Trash2, Eye } from 'lucide-react';

export function StatusChip({ status }: { status: string }) {
  const color =
    status === 'active' || status === 'live' || status === 'completed'
      ? 'success'
      : status === 'pending' || status === 'trial' || status === 'testing'
      ? 'secondary'
      : status === 'inactive' || status === 'paused' || status === 'draft'
      ? 'primary'
      : 'error';
  return <Chip label={status} color={color} size="small" variant="tonal" />;
}

export function TagChips({ tags }: { tags: string[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {tags.map((tag, i) => (
        <Chip key={i} label={tag} size="small" variant="outlined" color="primary" />
      ))}
    </div>
  );
}

export function AccountAvatar({ name }: { name: string }) {
  return (
    <Avatar size="sm" variant="circular">
      {name.split(' ').map((n) => n[0]).join('')}
    </Avatar>
  );
}

export function ActionButtons({ onView, onEdit, onDelete }: any) {
  return (
    <div className="flex gap-1">
      <Tooltip title="View">
        <Button size="icon" variant="text" onClick={onView}>
          <Eye className="w-4 h-4" />
        </Button>
      </Tooltip>
      <Tooltip title="Edit">
        <Button size="icon" variant="text" onClick={onEdit}>
          <Edit className="w-4 h-4" />
        </Button>
      </Tooltip>
      <Tooltip title="Delete">
        <Button size="icon" variant="text" color="error" onClick={onDelete}>
          <Trash2 className="w-4 h-4" />
        </Button>
      </Tooltip>
    </div>
  );
}

export function M3DataGrid(props: any) {
  return (
    <DataGrid
      {...props}
      slots={{ toolbar: GridToolbar, ...props.slots }}
      sx={{
        borderRadius: 1,
        border: '1px solid var(--md-sys-color-outline-variant)',
        backgroundColor: 'var(--md-sys-color-surface)',
        '& .MuiDataGrid-columnHeaders': {
          fontWeight: 600,
          fontSize: '1rem',
          textAlign: 'left',
        },
        '& .MuiDataGrid-row': {
          '&:nth-of-type(even)': {
            background: 'var(--md-sys-color-surface-container-lowest)',
          },
        },
        '& .MuiDataGrid-cell': {
          fontSize: '0.95rem',
          display: 'flex',
          justifyContent: 'flex-start',
          alignItems: 'center',
          textAlign: 'left',
        },
        '& .MuiDataGrid-footerContainer': {
        },
        '& .MuiDataGrid-selectedRowCount': {
          color: 'var(--md-sys-color-on-surface-variant)',
        },
        '& .MuiDataGrid-toolbarContainer': {
        },
        '& .MuiDataGrid-columnSeparator': {
          color: 'var(--md-sys-color-outline-variant)',
        },
        '& .MuiDataGrid-virtualScroller': {
          minHeight: 200,
        },
        '& .MuiDataGrid-columnHeader': {
          textAlign: 'left',
        },
      }}
      className="!shadow-md"
      disableRowSelectionOnClick={false}
      disableColumnMenu={false}
      checkboxSelection
      density="comfortable"
      autoHeight
    />
  );
} 