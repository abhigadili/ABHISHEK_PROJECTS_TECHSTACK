import { Home, FileText, Image, Settings, Code, Star } from "lucide-react";
import React from "react";

// Noop handler for interactive callbacks
export const noop = () => {};

// Table mock data
export const mockTableColumns = [
  { id: "id", label: "ID", width: 70 },
  { id: "name", label: "Name", width: 180 },
  { id: "email", label: "Email", width: 220 },
  { id: "role", label: "Role", width: 120 },
  { id: "status", label: "Status", width: 100 },
];

export const mockTableRows = [
  { id: 1, name: "Alice Johnson", email: "alice@example.com", role: "Admin", status: "Active" },
  { id: 2, name: "Bob Smith", email: "bob@example.com", role: "Editor", status: "Active" },
  { id: 3, name: "Carol White", email: "carol@example.com", role: "Viewer", status: "Inactive" },
  { id: 4, name: "David Lee", email: "david@example.com", role: "Editor", status: "Active" },
  { id: 5, name: "Eva Brown", email: "eva@example.com", role: "Admin", status: "Pending" },
];

// DataGrid columns (MUI format)
export const mockDataGridColumns = [
  { field: "id", headerName: "ID", width: 70 },
  { field: "name", headerName: "Name", width: 180 },
  { field: "email", headerName: "Email", width: 220 },
  { field: "role", headerName: "Role", width: 120 },
  { field: "status", headerName: "Status", width: 100 },
];

// List items
export const mockListItems = [
  { id: "1", primary: "Inbox", secondary: "3 new messages", icon: Home },
  { id: "2", primary: "Documents", secondary: "12 files", icon: FileText },
  { id: "3", primary: "Photos", secondary: "48 images", icon: Image },
  { id: "4", primary: "Settings", secondary: "App preferences", icon: Settings },
];

// TreeView data
export const mockTreeData = [
  {
    id: "1",
    label: "Documents",
    type: "folder" as const,
    children: [
      { id: "1-1", label: "README.md", type: "document" as const },
      { id: "1-2", label: "package.json", type: "code" as const },
    ],
  },
  {
    id: "2",
    label: "Source",
    type: "folder" as const,
    children: [
      { id: "2-1", label: "index.ts", type: "code" as const },
      { id: "2-2", label: "App.tsx", type: "code" as const },
    ],
  },
  {
    id: "3",
    label: "Assets",
    type: "folder" as const,
    children: [
      { id: "3-1", label: "logo.png", type: "image" as const },
    ],
  },
];

// Breadcrumbs
export const mockBreadcrumbs = [
  { label: "Home", href: "#" },
  { label: "Components", href: "#" },
  { label: "Preview" },
];

// Select / Autocomplete options
export const mockSelectOptions = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
  { value: "angular", label: "Angular" },
  { value: "svelte", label: "Svelte" },
];

export const mockAutocompleteOptions = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "rust", label: "Rust" },
  { value: "go", label: "Go" },
];

// Stepper steps
export const mockStepperSteps = [
  { title: "Account Setup" },
  { title: "Personal Info" },
  { title: "Review & Submit" },
];

// TransferList data
export const mockTransferLeft = ["React", "Vue", "Angular", "Svelte"];
export const mockTransferRight = ["Next.js", "Nuxt"];

// Menu options
export const mockMenuOptions = [
  { label: "Edit", value: "edit", onClick: noop },
  { label: "Duplicate", value: "duplicate", onClick: noop },
  { label: "Delete", value: "delete", onClick: noop },
  { label: "Archive", value: "archive", disabled: true, onClick: noop },
];

// SpeedDial actions
export const mockSpeedDialActions = [
  { icon: React.createElement(FileText, { className: "w-5 h-5" }), name: "File", onClick: noop },
  { icon: React.createElement(Image, { className: "w-5 h-5" }), name: "Image", onClick: noop },
  { icon: React.createElement(Code, { className: "w-5 h-5" }), name: "Code", onClick: noop },
  { icon: React.createElement(Star, { className: "w-5 h-5" }), name: "Favorite", onClick: noop },
];
