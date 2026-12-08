import { Sliders } from "lucide-react";
import React, { useState } from "react";

import { BestPractices } from "./BestPractices";
import { CodeBlock } from "./CodeBlock";
import { Card } from "./common/Card";
import { Select } from "./common/Select/Select";
import { PageHeader } from "./PageHeader";
import { SectionHeader } from "./SectionHeader";

const SelectInputs: React.FC = () => {
  // Select states
  const [singleSelect, setSingleSelect] = useState("");
  const [multiSelect, setMultiSelect] = useState<string[]>([]);
  const [countrySelect, setCountrySelect] = useState("");
  const [languageSelect, setLanguageSelect] = useState<string[]>([]);

  const selectOptions = [
    { value: "option1", label: "Option 1" },
    { value: "option2", label: "Option 2" },
    { value: "option3", label: "Option 3" },
    { value: "option4", label: "Option 4" },
  ];

  const countryOptions = [
    { value: "us", label: "United States" },
    { value: "ca", label: "Canada" },
    { value: "uk", label: "United Kingdom" },
    { value: "au", label: "Australia" },
    { value: "de", label: "Germany" },
    { value: "fr a", label: "France" },
    { value: "jp", label: "Japan" },
  ];

  const languageOptions = [
    { value: "en", label: "English" },
    { value: "es", label: "Spanish" },
    { value: "fr", label: "French" },
    { value: "de", label: "German" },
    { value: "it", label: "Italian" },
    { value: "ja", label: "Japanese" },
    { value: "zh", label: "Chinese" },
  ];

  return (
    <div className="max-w-7xl mx-auto p-6">
      <PageHeader
        title="Select Inputs"
        description="Select inputs allow users to choose one or more options from a list. They're ideal for presenting a large number of options in a compact space."
        icon={<Sliders className="w-8 h-8" />}
      />

      {/* Types */}
      <section className="mb-12">
        <SectionHeader title="Types" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="p-6">
            <h3 className="text-xl font-medium text-[--md-sys-color-on-surface] mb-4">
              Single Select
            </h3>
            <div className="space-y-6">
              <Select
                id="single-select"
                label="Single Select"
                options={selectOptions}
                value={singleSelect}
                onChange={(value) => setSingleSelect(value as string)}
                placeholder="Choose an option"
              />

              <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                  Single select inputs allow users to choose one option from a
                  list. They're ideal when there are more than 5 options.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-xl font-medium text-[--md-sys-color-on-surface] mb-4">
              Multi Select
            </h3>
            <div className="space-y-6">
              <Select
                id="multi-select"
                label="Multi Select"
                options={selectOptions}
                value={multiSelect}
                onChange={(value) => setMultiSelect(value as string[])}
                placeholder="Choose multiple options"
                multiple
              />

              <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                  Multi select inputs allow users to choose multiple options
                  from a list. Selected options appear as chips that can be
                  removed individually.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* States */}
      <section className="mb-12">
        <SectionHeader title="States" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="p-6">
            <h3 className="text-xl font-medium text-[--md-sys-color-on-surface] mb-4">
              Disabled State
            </h3>
            <div className="space-y-6">
              <Select
                id="disabled-select"
                label="Disabled Select"
                options={selectOptions}
                value={[]}
                onChange={() => {}}
                placeholder="Disabled select"
                disabled
              />

              <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                  Disabled select inputs indicate that the field is not
                  currently available for interaction.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-xl font-medium text-[--md-sys-color-on-surface] mb-4">
              Error State
            </h3>
            <div className="space-y-6">
              <Select
                id="error-select"
                label="Error Select"
                options={selectOptions}
                value={[]}
                onChange={() => {}}
                placeholder="Select with error"
                error="Please select an option"
              />

              <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                  Error states indicate that there's an issue with the
                  selection, such as a required field that hasn't been filled.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Real-world Examples */}
      <section className="mb-12">
        <SectionHeader title="Real-world Examples" />

        <Card className="p-6">
          <h3 className="text-xl font-medium text-[--md-sys-color-on-surface] mb-4">
            Form with Select Inputs
          </h3>
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="text-lg font-medium text-[--md-sys-color-on-surface]">
                Profile Settings
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  id="country-select"
                  label="Country"
                  options={countryOptions}
                  value={countrySelect}
                  onChange={(value) => setCountrySelect(value as string)}
                  placeholder="Select your country"
                  required
                />
                <Select
                  id="language-select"
                  label="Languages"
                  options={languageOptions}
                  value={languageSelect}
                  onChange={(value) => setLanguageSelect(value as string[])}
                  placeholder="Select languages"
                  multiple
                />
              </div>
            </div>

            <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
              <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                Select inputs are commonly used in forms to collect structured
                data like countries, languages, categories, etc.
              </p>
            </div>
          </div>
        </Card>
      </section>

      {/* Implementation */}
      <section className="mb-12">
        <SectionHeader title="Implementation" />
        <Card className="p-6">
          <CodeBlock
            language="tsx"
            code={`// Single Select
<Select
  id="single-select"
  label="Single Select"
  options={[
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' },
    { value: 'option3', label: 'Option 3' }
  ]}
  value={value}
  onChange={setValue}
  placeholder="Choose an option"
/>

// Multi Select
<Select
  id="multi-select"
  label="Multi Select"
  options={options}
  value={value}
  onChange={setValue}
  placeholder="Choose multiple options"
  multiple
/>

// Disabled Select
<Select
  id="disabled-select"
  label="Disabled Select"
  options={options}
  value={[]}
  onChange={() => {}}
  placeholder="Disabled select"
  disabled
/>

// Error Select
<Select
  id="error-select"
  label="Error Select"
  options={options}
  value={[]}
  onChange={() => {}}
  placeholder="Select with error"
  error="Please select an option"
/>`}
          />
        </Card>
      </section>

      {/* Best Practices */}
      <section>
        <SectionHeader title="Best Practices" />
        <BestPractices
          doItems={[
            { text: "Use select inputs when there are more than 5 options" },
            { text: "Provide clear labels and placeholders" },
            {
              text: "Sort options in a logical order (alphabetical, numerical, etc.)",
            },
            {
              text: "Use multi-select when users need to choose multiple options",
            },
            { text: "Consider using autocomplete for large option lists" },
          ]}
          dontItems={[
            {
              text: "Use select inputs for fewer than 5 options (use radio buttons instead)",
            },
            { text: "Hide important options in nested dropdowns" },
            { text: "Use overly long option labels" },
            { text: "Nest select inputs too deeply" },
            {
              text: "Use select inputs for binary choices (use switches or checkboxes instead)",
            },
          ]}
        />
      </section>
    </div>
  );
};

export default SelectInputs;
