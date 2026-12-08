import { TemplateFilters } from './template/TemplateFilters';
import { TemplateSection } from './template/TemplateSection';
import type { Template, TemplateCategory, TemplateFilter } from '../types/types';

interface TemplateSelectorProps {
  templates: Template[];
  selectedTemplate: Template | null;
  onTemplateSelect: (templateId: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedFilters: TemplateCategory[];
  onFilterToggle: (filter: TemplateCategory) => void;
}

export function TemplateSelector({
  templates,
  selectedTemplate,
  onTemplateSelect,
  searchQuery,
  onSearchChange,
  selectedFilters,
  onFilterToggle
}: TemplateSelectorProps) {
  const templateFilters: { id: TemplateCategory; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'default', label: 'Default' },
    { id: 'saved', label: 'Saved' },
    { id: 'custom', label: 'Custom' }
  ];

  const filteredTemplates = templates.filter(template => 
    (template.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
     template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
     template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  return (
    <div>
      <TemplateFilters
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        selectedFilters={selectedFilters}
        onFilterToggle={onFilterToggle}
        templateFilters={templateFilters}
      />

      <div className="space-y-8">
        {/* Default Templates Section */}
        {(selectedFilters.includes('all') || selectedFilters.includes('default')) && (
          <TemplateSection
            category="default"
            title="Default Promos"
            templates={filteredTemplates}
            selectedTemplate={selectedTemplate}
            onTemplateSelect={onTemplateSelect}
          />
        )}

        {/* Saved Templates Section */}
        {(selectedFilters.includes('all') || selectedFilters.includes('saved')) && (
          <TemplateSection
            category="saved"
            title="Saved Promos"
            templates={filteredTemplates}
            selectedTemplate={selectedTemplate}
            onTemplateSelect={onTemplateSelect}
          />
        )}

        {/* Custom Templates Section */}
        {(selectedFilters.includes('all') || selectedFilters.includes('custom')) && (
          <TemplateSection
            category="custom"
            title="Custom Promos"
            templates={filteredTemplates}
            selectedTemplate={selectedTemplate}
            onTemplateSelect={onTemplateSelect}
          />
        )}
      </div>
    </div>
  );
}