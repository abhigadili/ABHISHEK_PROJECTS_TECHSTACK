import { Calendar } from "lucide-react";
import React, { useState } from "react";

import { AccessibilitySection } from "../../../components/AccessibilitySection";
import { BestPractices } from "../../../components/BestPractices";
import { CodeBlock } from "../../../components/CodeBlock";
import { Accordion } from "../../../components/common/Accordion/Accordion";
import { Card } from "../../../components/common/Card/Card";
import {
  DatePicker,
  DateRangePicker,
  DateTimePicker,
  DateTimeRangePicker,
  DateTimeSecondsPicker,
  TimePicker,
} from "../../../components/common/DatePicker/DatePicker";
import { SectionHeader } from "../../../components/common/SectionHeader";
import { PageHeader } from "../../../components/PageHeader";
import { PageNavigation } from "../../../components/PageNavigation";

const DateTimePickerPage: React.FC = () => {
  // State for different picker types
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [selectedDateTime, setSelectedDateTime] = useState<Date | null>(
    new Date()
  );
  const [selectedDateTimeSeconds, setSelectedDateTimeSeconds] = useState<Date | null>(
    new Date()
  );
  const [selectedTime, setSelectedTime] = useState<Date | null>(new Date());

  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([
    new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
    new Date(),
  ]);
  const [dateTimeRange, setDateTimeRange] = useState<
    [Date | null, Date | null]
  >([new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), new Date()]);

  // State for different variants
  const [disabledDate, setDisabledDate] = useState<Date | null>(new Date());
  const [errorDate, setErrorDate] = useState<Date | null>(new Date());
  const [_customFormatDate, _setCustomFormatDate] = useState<Date | null>(
    new Date()
  );

  // State for the static date picker
  const [_staticDate, _setStaticDate] = useState<Date | null>(new Date());

  // State for required field validation
  const [requiredDate, setRequiredDate] = useState<Date | null>(null);
  const [requiredDateTouched, setRequiredDateTouched] = useState(false);
  const [requiredDateTime, setRequiredDateTime] = useState<Date | null>(null);
  const [requiredDateTimeTouched, setRequiredDateTimeTouched] = useState(false);

  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <div className="space-y-4">
        <PageHeader
          title="Date & Time Pickers"
          description="Date and time pickers allow users to select specific dates, times, or date ranges with an intuitive and visually appealing interface that follows Material Design 3 principles."
          icon={<Calendar />}
        />
      </div>

      <div className="flex flex-col gap-8 2xl:flex-row">
        <div className="flex-1 min-w-0">
          {/* Types */}
          <section className="mb-12">
            <SectionHeader title="Variants" variant="h2" />

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <Card>
                <div className="p-6">
                  <SectionHeader
                    title="Date Picker"
                    description="Use for selecting a single date. Common in booking systems, reporting periods, and date-based filters."
                  />
                  <div className="space-y-6">
                    <DatePicker
                      label="Select Date"
                      value={selectedDate}
                      onChange={setSelectedDate}
                      helperText="Choose a date - click OK to confirm selection"
                      className="!max-w-[250px]"
                    />
                  </div>
                </div>
              </Card>

              <Card>
                <div className="p-6">
                  <SectionHeader
                    title="Time Picker"
                    description="Use for selecting a single time. Common in scheduling systems, event planning, and time-sensitive reporting."
                  />
                  <div className="space-y-6">
                    <TimePicker
                      label="Select Time"
                      value={selectedTime}
                      onChange={setSelectedTime}
                      helperText="Choose a time - click OK to confirm selection"
                    />
                  </div>
                </div>
              </Card>
            </div>
          </section>

          <section className="mb-12">
            <div className="space-y-6">
              <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
                  Basic Date Picker Usage
                </h3>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { DatePicker } from '@lm-org/rds';
import { useState } from 'react';`}
                  />
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add the following code above the &apos;return&apos;
                    statement in your <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="p-6">
  <DatePicker
    label="Select Date"
    value={selectedDate}
    onChange={setSelectedDate}
    helperText="Choose a date - click OK to confirm selection"
    className="!max-w-[250px]"
  />
</div>`}
                  />
                </Accordion>
              </div>
            </div>
          </section>

          <section className="mb-12">
            <div className="space-y-6">
              <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
                  Time Picker Usage
                </h3>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { TimePicker } from '@lm-org/rds';
import { useState } from 'react';`}
                  />
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add the following code above the &apos;return&apos;
                    statement in your <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [selectedTime, setSelectedTime] = useState<Date | null>(new Date());`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="p-6">
  <TimePicker
    label="Select Time"
    value={selectedTime}
    onChange={setSelectedTime}
    helperText="Choose a time - click OK to confirm selection"
  />
</div>`}
                  />
                </Accordion>
              </div>
            </div>
          </section>

          {/* Advanced Types */}
          <section className="mb-12">
            <SectionHeader title="Advanced Types" />

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <Card>
                <div className="p-6">
                  <SectionHeader
                    title="Date & Time Picker"
                    description="Use for selecting a date and time. Common in booking systems, scheduling systems, and time-sensitive reporting."
                  />
                  <div className="space-y-6">
                    <DateTimePicker
                      label="Select Date & Time"
                      required={true}
                      value={null}
                      onChange={setSelectedDateTime}
                      helperText="Choose date and time - click OK to confirm selection"
                      className="!max-w-[250px]"
                    />
                  </div>
                </div>
              </Card>

              <Card>
                <div className="p-6">
                  <SectionHeader
                    title="Date & Time Picker (seconds variant)"
                    description="Use for selecting a date, time, and seconds. Common in booking systems, scheduling systems, and time-sensitive reporting."
                  />
                  <div className="space-y-6">
                    <DateTimeSecondsPicker
                      label="Select Date & Time"
                      value={selectedDateTimeSeconds}
                      onChange={setSelectedDateTimeSeconds}
                      helperText="Choose date, time and seconds - click OK to confirm selection"
                      className="!max-w-[250px]"
                    />
                  </div>
                </div>
              </Card>

              <Card>
                <div className="p-6">
                  <SectionHeader
                    title="Date Range Picker"
                    description="Use for selecting a range of dates. Common in booking systems, reporting periods, and date-based filters."
                  />

                  <div className="space-y-6">
                    <DateRangePicker
                      label="Select Date Range"
                      value={[null, null]}
                      onChange={setDateRange}
                      helperText="Choose start and end dates - click Apply to confirm selection"
                      className="!max-w-[250px]"
                    />
                  </div>
                </div>
              </Card>

              <Card>
                <div className="p-6">
                  <SectionHeader
                    title="Date & Time Range Picker"
                    description="Use for selecting a range of dates and times. Common in scheduling systems, event planning, and time-sensitive reporting."
                  />
                  <div className="space-y-6">
                    <DateTimeRangePicker
                      label="Select Date & Time Range"
                      value={dateTimeRange}
                      onChange={setDateTimeRange}
                      helperText="Choose start and end dates with times - click OK to confirm selection"
                    />
                  </div>
                </div>
              </Card>
            </div>
          </section>

          <section className="mb-12">
            <div className="space-y-6">
              <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
                  Date & Time Picker Usage
                </h3>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { DateTimePicker } from '@lm-org/rds';
import { useState } from 'react';`}
                  />
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add the following code above the &apos;return&apos;
                    statement in your <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [selectedDateTime, setSelectedDateTime] = useState<Date | null>(new Date());`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="p-6">
  <DateTimePicker
    label="Select Date & Time"
    value={selectedDateTime}
    onChange={setSelectedDateTime}
    helperText="Choose date and time - click OK to confirm selection"
    className="!max-w-[250px]"
  />
</div>`}
                  />
                </Accordion>
              </div>
            </div>
          </section>

          <section className="mb-12">
            <div className="space-y-6">
              <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
                  Date, Time & Seconds Picker Usage
                </h3>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { DateTimeSecondsPicker } from '@lm-org/rds';
import { useState } from 'react';`}
                  />
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add the following code above the &apos;return&apos;
                    statement in your <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [selectedDateTimeSeconds, setSelectedDateTimeSeconds] = useState<Date | null>(new Date());`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="p-6">
  <DateTimeSecondsPicker
    label="Select Date & Time"
    value={selectedDateTimeSeconds}
    onChange={setSelectedDateTimeSeconds}
    helperText="Choose date, time and seconds - click OK to confirm selection"
    className="!max-w-[250px]"
  />
</div>`}
                  />
                </Accordion>
              </div>
            </div>
          </section>

          <section className="mb-12">
            <div className="space-y-6">
              <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
                  Date Range Picker Usage
                </h3>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { DateRangePicker } from '@lm-org/rds';
import { useState } from 'react';`}
                  />
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add the following code above the &apos;return&apos;
                    statement in your <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([
  new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
  new Date()
]);`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="p-6">
  <DateRangePicker
    label="Select Date Range"
    value={dateRange}
    onChange={setDateRange}
    helperText="Choose start and end dates - click Apply to confirm selection"
    className="!max-w-[250px]"
  />
</div>`}
                  />
                </Accordion>
              </div>
            </div>
          </section>

          <section className="mb-12">
            <div className="space-y-6">
              <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
                  Date & Time Range Picker Usage
                </h3>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { DateTimeRangePicker } from '@lm-org/rds';
import { useState } from 'react';`}
                  />
                  <div className="mb-1 mt-3 text-body-small text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add the following code above the &apos;return&apos;
                    statement in your <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [dateTimeRange, setDateTimeRange] = useState<[Date | null, Date | null]>([
  new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
  new Date()
]);`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="p-6">
  <DateTimeRangePicker
    label="Select Date & Time Range"
    value={dateTimeRange}
    onChange={setDateTimeRange}
    helperText="Choose start and end dates with times - click OK to confirm selection"
    className="!max-w-[400px]"
  />
</div>`}
                  />
                </Accordion>
              </div>
            </div>
          </section>

          {/* States */}
          <section className="mb-12">
            <SectionHeader title="States" />

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <Card>
                <div className="p-6">
                  <SectionHeader
                    title="Disabled State"
                    description="Use when the picker is not available due to dependencies, permissions, or current context. Should provide clear indication of why it's disabled."
                  />
                  <div className="space-y-6">
                    <DatePicker
                      label="Disabled Date Picker"
                      value={disabledDate}
                      onChange={setDisabledDate}
                      disabled={true}
                      helperText="This picker is disabled"
                      className="!max-w-[250px]"
                    />
                  </div>
                </div>
              </Card>

              <Card>
                <div className="p-6">
                  <SectionHeader
                    title="Error State"
                    description="Use when there's a validation error, such as an invalid date format or when the selected date conflicts with business rules."
                  />
                  <div className="space-y-6">
                    <DatePicker
                      label="Error Date Picker"
                      value={errorDate}
                      onChange={setErrorDate}
                      error={true}
                      helperText="Invalid date selected"
                      className="!max-w-[250px]"
                    />
                  </div>
                </div>
              </Card>
            </div>
          </section>

          <section className="mb-12">
            <div className="space-y-6">
              <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
                  Error State Usage
                </h3>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { DatePicker } from '@lm-org/rds';
import { useState } from 'react';`}
                  />
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add the following code above the &apos;return&apos;
                    statement in your <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [errorDate, setErrorDate] = useState<Date | null>(new Date());`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="p-6">
  <DatePicker
    label="Error Date Picker"
    value={errorDate}
    onChange={setErrorDate}
    error={true}
    helperText="Invalid date selected"
    className="!max-w-[250px]"
  />
</div>`}
                  />
                </Accordion>
              </div>
            </div>
          </section>

          {/* Required Field Validation */}
          <section className="mb-12">
            <SectionHeader 
              title="Required Field Validation" 
              description="Demonstrates how to handle required fields with asterisk display and touch-based error messages."
            />

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <Card>
                <div className="p-6">
                  <SectionHeader
                    title="Required Date Picker"
                    description="Shows asterisk beside label and displays error message when touched without selection."
                  />
                  <div className="space-y-6">
                    <DatePicker
                      label="Select Date"
                      value={requiredDate}
                      onChange={(date) => {
                        setRequiredDate(date);
                        if (date) setRequiredDateTouched(true);
                      }}
                      required={true}
                      error={requiredDateTouched && !requiredDate}
                      helperText={
                        requiredDateTouched && !requiredDate
                          ? "Please select select date"
                          : "Choose a date - click OK to confirm selection"
                      }
                      onBlur={() => setRequiredDateTouched(true)}
                      className="!max-w-[250px]"
                    />
                  </div>
                </div>
              </Card>

              <Card>
                <div className="p-6">
                  <SectionHeader
                    title="Required Date & Time Picker"
                    description="Shows asterisk beside label and displays error message when touched without selection."
                  />
                  <div className="space-y-6">
                    <DateTimePicker
                      label="Select Date & Time"
                      value={requiredDateTime}
                      onChange={(date) => {
                        setRequiredDateTime(date);
                        if (date) setRequiredDateTimeTouched(true);
                      }}
                      required={true}
                      error={requiredDateTimeTouched && !requiredDateTime}
                      helperText={
                        requiredDateTimeTouched && !requiredDateTime
                          ? "Please select select date & time"
                          : "Choose date and time - click OK to confirm selection"
                      }
                      onBlur={() => setRequiredDateTimeTouched(true)}
                      className="!max-w-[250px]"
                    />
                  </div>
                </div>
              </Card>
            </div>
          </section>

          <section className="mb-12">
            <div className="space-y-6">
              <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
                  Required Field Validation Usage
                </h3>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { DatePicker } from '@lm-org/rds';
import { useState } from 'react';`}
                  />
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add the following code above the &apos;return&apos;
                    statement in your <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [requiredDate, setRequiredDate] = useState<Date | null>(null);
const [requiredDateTouched, setRequiredDateTouched] = useState(false);`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="p-6">
  <DatePicker
    label="Select Date"
    value={requiredDate}
    onChange={(date) => {
      setRequiredDate(date);
      if (date) setRequiredDateTouched(true);
    }}
    required={true}
    error={requiredDateTouched && !requiredDate}
    helperText={
      requiredDateTouched && !requiredDate
        ? "Please select select date"
        : "Choose a date - click OK to confirm selection"
    }
    onBlur={() => setRequiredDateTouched(true)}
    className="!max-w-[250px]"
  />
</div>`}
                  />
                </Accordion>
              </div>
            </div>
          </section>

          {/* Best Practices */}
          <section>
            <SectionHeader title="Best Practices" description="Guidelines for using the date and time pickers with proper accessibility and user experience." variant="h2" />
            <BestPractices
              doItems={[
                {
                  text: "Use clear, descriptive labels for date and time pickers",
                },
                { text: "Provide helpful helper text to guide user input" },
                {
                  text: "Set appropriate min/max dates to prevent invalid selections",
                },
                { text: "Use date range pickers for period selections" },
                {
                  text: "Consider timezone implications for global applications",
                },
                { text: "Provide quick selection options for common dates" },
                {
                  text: "Use consistent date formats throughout your application",
                },
              ]}
              dontItems={[
                { text: "Use date pickers for simple yes/no questions" },
                { text: "Overwhelm users with too many date/time options" },
                { text: "Forget to handle timezone conversions" },
                { text: "Use unclear or ambiguous date formats" },
                { text: "Require exact time selection when only date matters" },
                { text: "Ignore mobile device date picker limitations" },
              ]}
            />
          </section>

          {/* Accessibility */}
          <section id="accessibility" className="mt-12 mb-12">
            <AccessibilitySection
              componentName="Date & Time Picker"
              keyboardShortcuts={[
                { key: "Tab", description: "Navigate between picker elements" },
                {
                  key: "Arrow Keys",
                  description: "Navigate through calendar days or time options",
                },
                { key: "Enter/Space", description: "Select date or time" },
                {
                  key: "Escape",
                  description: "Close picker without selection",
                },
                {
                  key: "Home/End",
                  description: "Jump to first/last day of month",
                },
                {
                  key: "Page Up/Down",
                  description: "Navigate to previous/next month",
                },
              ]}
              ariaLabels={[
                "Provide clear labels for all picker inputs",
                "Use aria-describedby to link helper text",
                "Include aria-invalid for error states",
                "Add aria-required for mandatory fields",
              ]}
              screenReaderFeatures={[
                "Current date/time selection is announced",
                "Calendar navigation is clearly communicated",
                "Error messages are announced immediately",
                "Date range boundaries are described",
              ]}
              additionalNotes={[
                "Ensure sufficient color contrast for calendar elements",
                "Provide alternative text for calendar navigation icons",
                "Test with screen readers for complex date interactions",
                "Consider voice input for date selection on mobile",
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Checkboxes",
              path: "/docs/components/form-controls/checkboxes",
            }}
            nextPage={{
              title: "Radio Buttons",
              path: "/docs/components/form-controls/radio-buttons",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default DateTimePickerPage;
