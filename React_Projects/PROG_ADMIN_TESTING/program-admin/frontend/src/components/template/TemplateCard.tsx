import React from 'react';
import type { Template } from '../../types/types';

interface TemplateCardProps {
  template: Template;
  isSelected: boolean;
  onSelect: (templateId: string) => void;
}

export function TemplateCard({ template, isSelected, onSelect }: TemplateCardProps) {
  return (
    <button
      onClick={() => onSelect(template.id)}
      className={`w-[250px] p-6 rounded-xl text-left transition-all ${
        isSelected
          ? 'bg-primary-container border-2 border-primary'
          : 'bg-white hover:bg-gray-50 border border-outline-variant'
      } shadow-elevation-1 hover:shadow-elevation-2`}
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
        isSelected
          ? 'bg-primary text-on-primary'
          : 'bg-primary/5 text-primary'
      }`}>
        <template.icon className="w-6 h-6" />
      </div>
      <h3 className={`text-lg font-medium mb-2 ${
        isSelected
          ? 'text-on-primary-container'
          : 'text-on-surface'
      }`}>
        {template.title}
      </h3>
      <p className={`text-sm mb-4 ${
        isSelected
          ? 'text-on-primary-container/90'
          : 'text-on-surface-variant'
      }`}>
        {template.description}
      </p>
      <div className="flex items-center gap-2 flex-wrap">
        {template.tags.map((tag) => (
          <span
            key={tag}
            className={`px-3 py-1.5 text-xs font-medium rounded-full ${
              isSelected 
                ? 'bg-primary/10 text-primary'
                : 'bg-surface-container-high text-on-surface-variant'
            }`}
          >
            {tag}
          </span>
        ))}
      </div>
    </button>
  );
}