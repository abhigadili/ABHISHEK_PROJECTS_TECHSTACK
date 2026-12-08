import React from 'react';

export function SelectableListHeader() {
  return (
    <div className="grid grid-cols-12 gap-4 px-4 py-2 bg-surface-container-low rounded-lg mb-2 text-sm font-medium text-on-surface-variant">
      <div className="col-span-1 flex items-center justify-center"></div>
      <div className="col-span-4 flex items-center">Name</div>
      <div className="col-span-5 flex items-center">Description</div>
      <div className="col-span-2 flex items-center justify-end">Count</div>
    </div>
  );
}