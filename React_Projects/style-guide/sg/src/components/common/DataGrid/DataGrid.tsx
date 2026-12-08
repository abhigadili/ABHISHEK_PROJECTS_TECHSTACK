import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { Edit, Eye, Trash2 } from "lucide-react";

import { Avatar } from "../Avatar";
import { Button } from "../Button";
import { Chip } from "../Chip";
import { Tooltip } from "../Tooltip";


export function StatusChip({ status }: { status: string }) {
  const getStatusConfig = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
      case "live":
      case "completed":
        return { color: "success" as const, variant: "tonal" as const };
      case "pending":
      case "trial":
      case "testing":
        return { color: "secondary" as const, variant: "tonal" as const };
      case "inactive":
      case "paused":
      case "draft":
      case "suspended":
        return { color: "error" as const, variant: "tonal" as const };
      default:
        return { color: "primary" as const, variant: "tonal" as const };
    }
  };

  const { color, variant } = getStatusConfig(status);
  return <Chip label={status} color={color} size="small" variant={variant} />;
}

export function TagChips({ tags }: { tags: string[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {tags.map((tag, i) => (
        <Chip
          key={i}
          label={tag}
          size="small"
          variant="outlined"
          color="primary"
        />
      ))}
    </div>
  );
}

export function AccountAvatar({ name }: { name: string }) {
  return (
    <Avatar size="sm" variant="circular">
      {name
        .split(" ")
        .map((n) => n[0])
        .join("")}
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
      rowHeight={40}
      sx={{
        borderRadius: 1,
        border: "1px solid var(--md-sys-color-outline-variant)",
        backgroundColor: "var(--md-sys-color-surface)",
        "& .MuiDataGrid-columnHeaders": {
          fontWeight: 600,
          fontSize: "0.813rem",
          textAlign: "left",
          height: "60px !important",
          minHeight: "60px !important",
          maxHeight: "60px !important",
        },
        "& .MuiDataGrid-row": {
          height: "40px !important",
          minHeight: "40px !important",
          maxHeight: "40px !important",
          "&:nth-of-type(even)": {
            background: "var(--md-sys-color-surface-container-lowest)",
          },
        },
        "& .MuiDataGrid-row--firstVisible": {
          height: "40px !important",
          minHeight: "40px !important",
          maxHeight: "40px !important",
        },
        "& .MuiDataGrid-row.MuiDataGrid-row--firstVisible": {
          height: "40px !important",
          minHeight: "40px !important",
          maxHeight: "40px !important",
        },
        "& .MuiDataGrid-cell": {
          fontSize: "0.875rem",
          display: "flex",
          justifyContent: "flex-start",
          alignItems: "center",
          textAlign: "left",
        },
        "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": {
          outline: "none",
        },
        "& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within": {
          outline: "none",
        },
        "& .MuiDataGrid-footerContainer": {},
        "& .MuiDataGrid-selectedRowCount": {
          color: "var(--md-sys-color-on-surface-variant)",
        },
        "& .MuiDataGrid-toolbarContainer": {},
        "& .MuiDataGrid-columnSeparator": {
          color: "var(--md-sys-color-outline-variant)",
        },
        "& .MuiDataGrid-virtualScroller": {
          minHeight: 200,
        },
        "& .MuiDataGrid-columnHeader": {
          textAlign: "left",
          height: "60px !important",
          minHeight: "60px !important",
          maxHeight: "60px !important",
        },
        "& .MuiDataGrid-virtualScrollerContent": {
          "& .MuiDataGrid-row": {
            height: "40px !important",
            minHeight: "40px !important",
            maxHeight: "40px !important",
          },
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
