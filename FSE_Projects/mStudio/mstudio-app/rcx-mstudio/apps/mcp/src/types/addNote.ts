export interface AddNoteData {
  serviceNote: string;
}

export interface AddNotePermissions {
  notes?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
}

export interface AddNoteConfig {
  label?: string;
}

export interface AddNoteActionHandlers {
  saveNote: () => void;
  closeSideNav: () => void;
}
