import React from 'react';
import { TemplateCard } from './TemplateCard';
import type { Template, TemplateCategory } from '../../types/types';

interface TemplateSectionProps {
  category: TemplateCategory;
  title: string;
  templates: Template[];
  selectedTemplate: Template | null;
  onTemplateSelect: (templateId: string) => void;
}

export function TemplateSection({ 
  category, 
  title, 
  templates, 
  selectedTemplate, 
  onTemplateSelect 
}: TemplateSectionProps) {
  const categoryTemplates = templates.filter(t => t.category === category);
  
  if (categoryTemplates.length === 0 && category === 'saved') {
    return (
      <div>
        <h3 className="text-lg font-medium text-on-surface mb-4">{title}</h3>
        <div className="bg-surface-container-lowest rounded-xl p-6 text-center">
          <p className="text-on-surface-variant">No saved promos yet.</p>
          <p className="text-sm text-on-surface-variant mt-2">
            Save a promo to access it quickly in the future.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg font-medium text-on-surface mb-4">{title}</h3>
      <div className="flex flex-wrap gap-6">
        {categoryTemplates.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            isSelected={selectedTemplate?.id === template.id}
            onSelect={onTemplateSelect}
          />
        ))}
      </div>
    </div>
  );
}