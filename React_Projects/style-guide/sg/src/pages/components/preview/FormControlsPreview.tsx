import React, { useState } from "react";
import { Search, Eye } from "lucide-react";
import { TextField } from "../../../components/common/TextField/TextField";
import { Select } from "../../../components/common/Select/Select";
import { Autocomplete } from "../../../components/common/Autocomplete/Autocomplete";
import { Checkbox } from "../../../components/common/Checkbox/Checkbox";
import { RadioGroup } from "../../../components/common/RadioGroup/RadioGroup";
import { Switch } from "../../../components/common/Switch/Switch";
import { Slider } from "../../../components/common/Slider/Slider";
import { Rating } from "../../../components/common/Rating/Rating";
import { DatePicker } from "../../../components/common/DatePicker/DatePicker";
import { ToggleButton } from "../../../components/common/ToggleButton/ToggleButton";
import { FormLabel } from "../../../components/common/FormLabel/FormLabel";
import { Card } from "../../../components/common/Card/Card";
import { SectionHeader } from "../../../components/common/SectionHeader/SectionHeader";
import { mockSelectOptions, mockAutocompleteOptions, noop } from "./mockData";
import { LocalizationProvider } from "@mui/x-date-pickers-pro/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers-pro/AdapterDateFns";

const FormControlsPreview: React.FC = () => {
  const [selectValue, setSelectValue] = useState("react");
  const [multiSelectValue, setMultiSelectValue] = useState<string[]>(["react", "vue"]);
  const [radioValue, setRadioValue] = useState("option1");
  const [sliderValue, setSliderValue] = useState<number>(40);
  const [rangeValue, setRangeValue] = useState<number[]>([20, 60]);
  const [toggleValue, setToggleValue] = useState("bold");
  const [dateValue, setDateValue] = useState<Date | null>(null);

  return (
    <div className="space-y-8">
      {/* TextField */}
      <div>
        <SectionHeader title="TextField" />
        <Card className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextField id="tf-default" label="Default" />
            <TextField id="tf-placeholder" label="With Placeholder" placeholder="Enter text..." />
            <TextField id="tf-error" label="Error State" error errorMessage="This field is required" />
            <TextField id="tf-helper" label="With Helper Text" helperText="Helpful information" />
            <TextField id="tf-disabled" label="Disabled" disabled value="Disabled value" />
            <TextField id="tf-required" label="Required Field" required />
            <TextField id="tf-prefix" label="With Prefix" prefix={<Search className="w-4 h-4" />} />
            <TextField id="tf-suffix" label="With Suffix" suffix={<Search className="w-4 h-4" />} />
          </div>
        </Card>
      </div>

      {/* Select */}
      <div>
        <SectionHeader title="Select" />
        <Card className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              id="select-single"
              label="Single Select"
              options={mockSelectOptions}
              value={selectValue}
              onChange={(v) => setSelectValue(v as string)}
            />
            <Select
              id="select-multi"
              label="Multi Select"
              options={mockSelectOptions}
              value={multiSelectValue}
              onChange={(v) => setMultiSelectValue(v as string[])}
              multiple
            />
            <Select
              id="select-searchable"
              label="Searchable Select"
              options={mockSelectOptions}
              value={selectValue}
              onChange={(v) => setSelectValue(v as string)}
              searchable
            />
            <Select
              id="select-disabled"
              label="Disabled Select"
              options={mockSelectOptions}
              value="react"
              onChange={noop}
              disabled
            />
          </div>
        </Card>
      </div>

      {/* Autocomplete */}
      <div>
        <SectionHeader title="Autocomplete" />
        <Card className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Autocomplete
              id="ac-basic"
              label="Basic Autocomplete"
              options={mockAutocompleteOptions}
            />
            <Autocomplete
              id="ac-disabled"
              label="Disabled Autocomplete"
              options={mockAutocompleteOptions}
              disabled
            />
          </div>
        </Card>
      </div>

      {/* Checkbox */}
      <div>
        <SectionHeader title="Checkbox" />
        <Card className="p-6">
          <div className="flex flex-wrap gap-6 items-start">
            <Checkbox id="cb-checked" label="Checked" checked />
            <Checkbox id="cb-unchecked" label="Unchecked" />
            <Checkbox id="cb-indeterminate" label="Indeterminate" indeterminate />
            <Checkbox id="cb-disabled" label="Disabled" disabled />
          </div>
        </Card>
      </div>

      {/* RadioGroup */}
      <div>
        <SectionHeader title="RadioGroup" />
        <Card className="p-6">
          <RadioGroup
            id="rg-demo"
            label="Select an option"
            options={[
              { label: "Option One", value: "option1" },
              { label: "Option Two", value: "option2" },
              { label: "Option Three (disabled)", value: "option3", disabled: true },
            ]}
            value={radioValue}
            onChange={setRadioValue}
            row
          />
        </Card>
      </div>

      {/* Switch */}
      <div>
        <SectionHeader title="Switch" />
        <Card className="p-6">
          <div className="space-y-4">
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Variants</p>
              <div className="flex flex-wrap gap-6">
                <Switch id="sw-default" label="Default" variant="default" checked />
                <Switch id="sw-material" label="Material" variant="material" checked />
                <Switch id="sw-brand" label="Brand" variant="brand" checked />
              </div>
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Sizes</p>
              <div className="flex flex-wrap gap-6">
                <Switch id="sw-sm" label="Small" size="small" checked />
                <Switch id="sw-md" label="Medium" size="medium" checked />
                <Switch id="sw-lg" label="Large" size="large" checked />
              </div>
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Colors</p>
              <div className="flex flex-wrap gap-6">
                <Switch id="sw-primary" label="Primary" color="primary" checked />
                <Switch id="sw-secondary" label="Secondary" color="secondary" checked />
                <Switch id="sw-success" label="Success" color="success" checked />
                <Switch id="sw-error" label="Error" color="error" checked />
              </div>
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">States</p>
              <div className="flex flex-wrap gap-6">
                <Switch id="sw-disabled" label="Disabled" disabled />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Slider */}
      <div>
        <SectionHeader title="Slider" />
        <Card className="p-6">
          <div className="space-y-6 max-w-md">
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Default</p>
              <Slider
                value={sliderValue}
                onChange={(_e, val) => setSliderValue(val as number)}
              />
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Range</p>
              <Slider
                value={rangeValue}
                onChange={(_e, val) => setRangeValue(val as number[])}
                valueLabelDisplay="auto"
              />
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Disabled</p>
              <Slider value={30} disabled />
            </div>
          </div>
        </Card>
      </div>

      {/* Rating */}
      <div>
        <SectionHeader title="Rating" />
        <Card className="p-6">
          <div className="flex flex-wrap gap-6 items-center">
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-2">Default</p>
              <Rating defaultValue={3} />
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-2">Read Only</p>
              <Rating value={4} readOnly />
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-2">Disabled</p>
              <Rating value={2} disabled />
            </div>
          </div>
        </Card>
      </div>

      {/* DatePicker */}
      <div>
        <SectionHeader title="DatePicker" />
        <Card className="p-6">
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <div className="max-w-xs">
              <DatePicker
                label="Select Date"
                value={dateValue}
                onChange={(val) => setDateValue(val)}
              />
            </div>
          </LocalizationProvider>
        </Card>
      </div>

      {/* ToggleButton */}
      <div>
        <SectionHeader title="ToggleButton" />
        <Card className="p-6">
          <div className="flex gap-1">
            {["bold", "italic", "underline"].map((val) => (
              <ToggleButton
                key={val}
                value={val}
                selected={toggleValue === val}
                onChange={(_e, newVal) => setToggleValue(newVal)}
              >
                {val.charAt(0).toUpperCase() + val.slice(1)}
              </ToggleButton>
            ))}
          </div>
        </Card>
      </div>

      {/* FormLabel */}
      <div>
        <SectionHeader title="FormLabel" />
        <Card className="p-6">
          <div className="flex flex-wrap gap-6">
            <FormLabel>Basic Label</FormLabel>
            <FormLabel required>Required Label</FormLabel>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default FormControlsPreview;
