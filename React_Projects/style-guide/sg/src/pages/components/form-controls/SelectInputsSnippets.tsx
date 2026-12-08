import React from 'react';

import { CodeBlock } from '../../../components/CodeBlock';

const SelectInputsSnippets: React.FC = () => (
  <div className="max-w-3xl mx-auto p-6">
    <h1 className="text-2xl font-bold mb-6">Select Input Code Snippets</h1>

    {/* Single Select & Single Select with Helper Text */}
    <h2 className="text-title-large font-semibold mt-8 mb-2">Single Select (with Helper Text)</h2>
    <CodeBlock
      language="tsx"
      code={`<FormControl fullWidth>
  <InputLabel id="country-select-label">Country</InputLabel>
  <Select
    labelId="country-select-label"
    id="country-select"
    value={country}
    label="Country"
    onChange={(e) => setCountry(e.target.value as string)}
  >
    {countryOptions.map((option) => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </Select>
  <FormHelperText>Select your country of residence.</FormHelperText>
</FormControl>`}
    />

    {/* Single Select with Error */}
    <h2 className="text-title-large font-semibold mt-8 mb-2">Single Select (Error State)</h2>
    <CodeBlock
      language="tsx"
      code={`<FormControl fullWidth error={!!errorValue}>
  <InputLabel id="currency-select-label">Currency</InputLabel>
  <Select
    labelId="currency-select-label"
    id="currency-select"
    value={currency}
    label="Currency"
    onChange={(e) => setCurrency(e.target.value as string)}
  >
    {currencyOptions.map((option) => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </Select>
  <FormHelperText>{errorValue ? 'Please select a currency.' : 'Select your preferred currency.'}</FormHelperText>
</FormControl>`}
    />

    {/* Multi Select with Chips & Helper Text */}
    <h2 className="text-title-large font-semibold mt-8 mb-2">Multi Select (with Chips & Helper Text)</h2>
    <CodeBlock
      language="tsx"
      code={`<FormControl fullWidth>
  <InputLabel id="skills-select-label">Skills</InputLabel>
  <Select
    labelId="skills-select-label"
    id="skills-select"
    multiple
    value={skills}
    onChange={(e) => setSkills(e.target.value as string[])}
    input={<OutlinedInput label="Skills" />}
    renderValue={(selected) => (
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
        {(selected as string[]).map((value) => {
          const option = skillOptions.find(opt => opt.value === value);
          return (
            <Chip 
              key={value} 
              label={option?.label} 
              onDelete={() => {
                setSkills(skills.filter(skill => skill !== value));
              }}
            />
          );
        })}
      </Box>
    )}
  >
    {skillOptions.map((option) => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </Select>
  <FormHelperText>Select your skills</FormHelperText>
</FormControl>`}
    />

    {/* Disabled Select & Required Select */}
    <h2 className="text-title-large font-semibold mt-8 mb-2">Disabled & Required Select</h2>
    <CodeBlock
      language="tsx"
      code={`<FormControl fullWidth disabled>
  <InputLabel id="disabled-select-label">Disabled Select</InputLabel>
  <Select
    labelId="disabled-select-label"
    id="disabled-select"
    value=""
    label="Disabled Select"
  >
    {options.map((option) => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </Select>
</FormControl>

<FormControl fullWidth required>
  <InputLabel id="city-select-label">City</InputLabel>
  <Select
    labelId="city-select-label"
    id="city-select"
    value={city}
    label="City"
    onChange={(e) => setCity(e.target.value as string)}
  >
    {cityOptions.map((option) => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </Select>
</FormControl>`}
    />

    {/* Multi Select with Search */}
    <h2 className="text-title-large font-semibold mt-8 mb-2">Multi Select with Search</h2>
    <CodeBlock
      language="tsx"
      code={`const [search, setSearch] = useState('');
const filteredOptions = skillOptions.filter(opt =>
  opt.label.toLowerCase().includes(search.toLowerCase())
);

<FormControl fullWidth>
  <InputLabel id="search-multiselect-label">Skills</InputLabel>
  <Select
    labelId="search-multiselect-label"
    id="search-multiselect"
    multiple
    value={skills}
    onChange={(e) => setSkills(e.target.value as string[])}
    input={<OutlinedInput label="Skills" />}
    renderValue={(selected) => (
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
        {(selected as string[]).map((value) => {
          const option = skillOptions.find(opt => opt.value === value);
          return (
            <Chip 
              key={value} 
              label={option?.label} 
              onDelete={() => {
                setSkills(skills.filter(skill => skill !== value));
              }}
            />
          );
        })}
      </Box>
    )}
  >
    <MenuItem disabled>
      <input
        type="text"
        placeholder="Search skills..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{ width: '100%', padding: 8 }}
      />
    </MenuItem>
    {filteredOptions.map((option) => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </Select>
  <FormHelperText>Search and select multiple skills</FormHelperText>
</FormControl>`}
    />

    {/* Error State Example */}
    <h2 className="text-title-large font-semibold mt-8 mb-2">Error State (General)</h2>
    <CodeBlock
      language="tsx"
      code={`<FormControl fullWidth error>
  <InputLabel id="error-select-label">Error Select</InputLabel>
  <Select
    labelId="error-select-label"
    id="error-select"
    value={value}
    label="Error Select"
    onChange={(e) => setValue(e.target.value as string)}
  >
    {options.map((option) => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </Select>
  <FormHelperText>This field is required</FormHelperText>
</FormControl>`}
    />

    {/* Variants with Helper Text */}
    <h2 className="text-title-large font-semibold mt-8 mb-2">Variants with Helper Text</h2>
    <CodeBlock
      language="tsx"
      code={`// Single Select with Helper Text
<FormControl fullWidth>
  <InputLabel id="country-select-label">Country</InputLabel>
  <Select
    labelId="country-select-label"
    id="country-select"
    value={country}
    label="Country"
    onChange={(e) => setCountry(e.target.value as string)}
  >
    {countryOptions.map((option) => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </Select>
  <FormHelperText>Select your country of residence.</FormHelperText>
</FormControl>

// Multi Select with Helper Text
<FormControl fullWidth>
  <InputLabel id="skills-select-label">Skills</InputLabel>
  <Select
    labelId="skills-select-label"
    id="skills-select"
    multiple
    value={skills}
    onChange={(e) => setSkills(e.target.value as string[])}
    input={<OutlinedInput label="Skills" />}
    renderValue={(selected) => (
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
        {(selected as string[]).map((value) => {
          const option = skillOptions.find(opt => opt.value === value);
          return (
            <Chip 
              key={value} 
              label={option?.label} 
              onDelete={() => {
                setSkills(skills.filter(skill => skill !== value));
              }}
            />
          );
        })}
      </Box>
    )}
  >
    {skillOptions.map((option) => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </Select>
  <FormHelperText>Select your skills</FormHelperText>
</FormControl>`}
    />

    {/* Implementation */}
    <h2 className="text-title-large font-semibold mt-8 mb-2">Implementation</h2>
    <CodeBlock
      language="tsx"
      code={`// Single Select
import { FormControl, InputLabel, Select, MenuItem } from '@lm-org/rds';

<FormControl fullWidth>
  <InputLabel id="country-select-label">Country</InputLabel>
  <Select
    labelId="country-select-label"
    id="country-select"
    value={country}
    label="Country"
    onChange={(e) => setCountry(e.target.value as string)}
  >
    {countryOptions.map((option) => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </Select>
</FormControl>

// Multi Select
import { FormControl, InputLabel, Select, MenuItem, Chip, OutlinedInput, Box } from '@lm-org/rds';

<FormControl fullWidth>
  <InputLabel id="skills-select-label">Skills</InputLabel>
  <Select
    labelId="skills-select-label"
    id="skills-select"
    multiple
    value={skills}
    onChange={(e) => setSkills(e.target.value as string[])}
    input={<OutlinedInput label="Skills" />}
    renderValue={(selected) => (
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
        {(selected as string[]).map((value) => {
          const option = skillOptions.find(opt => opt.value === value);
          return (
            <Chip 
              key={value} 
              label={option?.label} 
              onDelete={() => {
                setSkills(skills.filter(skill => skill !== value));
              }}
            />
          );
        })}
      </Box>
    )}
  >
    {skillOptions.map((option) => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </Select>
</FormControl>

// Error State
<FormControl fullWidth error>
  <InputLabel id="error-select-label">Error Select</InputLabel>
  <Select
    labelId="error-select-label"
    id="error-select"
    value={value}
    label="Error Select"
    onChange={(e) => setValue(e.target.value as string)}
  >
    {options.map((option) => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </Select>
  <FormHelperText>This field is required</FormHelperText>
</FormControl>`}
    />
  </div>
);

export default SelectInputsSnippets; 