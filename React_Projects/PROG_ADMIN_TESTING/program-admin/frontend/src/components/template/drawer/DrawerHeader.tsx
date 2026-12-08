import React from 'react';
import { Save, Plus, X } from 'lucide-react';
import type { Template } from '../../../types/types';

interface DrawerHeaderProps {
  template: Template;
  onClose: () => void;
  onSave: () => void;
  onUse: () => void;
}

export function DrawerHeader({
  template,
  onClose,
  onSave,
  onUse
}: DrawerHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b border-outline-variant p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
          <template.icon className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-on-surface">{template.title}</h2>
          <p className="text-sm text-on-surface-variant">{template.description}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onSave}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container-highest transition-colors"
          aria-label="Save template"
        >
          <Save className="h-5 w-5" />
          <span className="text-sm font-medium">Save Template</span>
        </button>
        <button
          onClick={onUse}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary/90 transition-colors"
          aria-label="Use template"
        >
          <Plus className="h-5 w-5" />
          <span className="text-sm font-medium">Use Template</span>
        </button>
        <button
          onClick={onClose}
          className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container-highest"
          aria-label="Close drawer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}