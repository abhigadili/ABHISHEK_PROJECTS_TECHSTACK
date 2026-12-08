import { CheckCircle, Laptop, Layout, Smartphone, Tablet } from "lucide-react";
import React, { useState } from "react";

import { BestPractices } from "../components/BestPractices";
import { CodeBlock } from "../components/CodeBlock";
import { Accordion } from "../components/common/Accordion/Accordion";
import { SectionHeader } from "../components/common/SectionHeader";
import PageContainer from "../components/PageContainer";
import { PageNavigation } from "../components/PageNavigation";

const platformTabs = [
  {
    label: "Mobile",
    icon: <Smartphone className="w-5 h-5 mr-2" />,
    diagram: (
      <div className="mx-auto w-20 h-40 rounded-xl border-2 border-[--md-sys-color-primary] bg-[--md-sys-color-surface-container] flex flex-col justify-between p-2">
        <div className="h-5 bg-[--md-sys-color-primary-container] rounded-t-lg" />
        <div className="flex-1 my-2 bg-white rounded" />
        <div className="h-5 bg-[--md-sys-color-primary-container] rounded-b-lg" />
      </div>
    ),
    tips: [
      "Single-column layouts, stacking content vertically",
      "Touch targets: minimum 48x48px",
      "Sticky bottom navigation or top app bar",
      "Safe area insets for notches and rounded corners",
      "Drawer menus for navigation",
      "Use sm Tailwind classes",
    ],
    code: `<div className="flex flex-col min-h-screen">
  <header className="fixed top-0 left-0 z-10 w-full h-16 bg-rds-primary">App Bar</header>
  <main className="flex-1 pt-16 pb-16">Content</main>
  <nav className="fixed bottom-0 left-0 z-10 w-full h-16 bg-rds-surface">Bottom Nav</nav>
</div>`,
  },
  {
    label: "Tablet",
    icon: <Tablet className="w-5 h-5 mr-2" />,
    diagram: (
      <div className="mx-auto w-36 h-28 rounded border-2 border-[--md-sys-color-primary] bg-[--md-sys-color-surface-container] flex flex-row justify-between p-2">
        <div className="w-8 bg-[--md-sys-color-primary-container] rounded-l-lg" />
        <div className="flex-1 mx-2 bg-white rounded" />
      </div>
    ),
    tips: [
      "Two-column layouts, navigation rail or drawer",
      "Split view for master-detail patterns",
      "Larger touch targets and spacing",
      "Use md Tailwind classes for layout changes",
    ],
    code: `<div className="min-h-screen md:flex">
  <aside className="hidden md:block md:w-64 bg-rds-surface-container">Nav Rail</aside>
  <main className="flex-1">Content</main>
</div>`,
  },
  {
    label: "Desktop",
    icon: <Laptop className="w-5 h-5 mr-2" />,
    diagram: (
      <div className="mx-auto w-56 h-28 rounded border-2 border-[--md-sys-color-primary] bg-[--md-sys-color-surface-container] flex flex-row justify-between p-2">
        <div className="w-14 bg-[--md-sys-color-primary-container] rounded-l-lg" />
        <div className="flex-1 mx-2 bg-white rounded" />
        <div className="w-8 bg-[--md-sys-color-primary-container] rounded-r-lg" />
      </div>
    ),
    tips: [
      "Multi-column layouts, persistent sidebars",
      "Keyboard navigation and shortcuts",
      "Resizable panels and advanced grids",
      "Use lg, xl, 2xl Tailwind classes",
    ],
    code: `<div className="min-h-screen lg:flex">
  <aside className="hidden lg:block lg:w-80 bg-rds-surface-container">Sidebar</aside>
  <main className="flex-1">Content</main>
</div>`,
  },
];

const LayoutPage: React.FC = () => {
  const [tab, setTab] = useState(0);

  return (
    <PageContainer
      title="Layout"
      description="Build beautiful, responsive layouts for every device using Material Design 3 principles and Tailwind CSS."
      icon={<Layout className="w-10 h-10 text-[--md-sys-color-primary]" />}
    >
      {/* Responsive Layout & Grid Info */}
      <section className="!mb-20">
        <h2 className="text-2xl font-bold text-[--md-sys-color-on-background] mb-2">
          Responsive Layout & Grid
        </h2>
        <p className="text-lg text-[--md-sys-color-on-surface-variant] mb-6">
          Layouts adapt to any device using Tailwind&apos;s responsive
          utilities. Start with a mobile-first approach, then add breakpoints
          for tablets and desktops. Adjust columns and gaps to fit your content
          and platform.
        </p>
        <div className="grid grid-cols-1 gap-10 md:grid-cols-1">
          <div>
            <div className="mb-4 p-4 rounded border-l-4 border-[--md-sys-color-primary] bg-[--md-sys-color-surface-container]">
              <span className="block font-semibold text-[--md-sys-color-primary] mb-1">
                Tip
              </span>
              <span className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                Use <span className="font-mono">grid-cols-1</span> for mobile,{" "}
                <span className="font-mono">md:grid-cols-6</span> for tablets,
                and <span className="font-mono">lg:grid-cols-12</span> for
                desktops.
              </span>
            </div>
            <ul className="list-disc pl-5 text-[--md-sys-color-on-surface-variant] space-y-2 text-base">
              <li>
                <span className="font-semibold text-[--md-sys-color-primary]">
                  Mobile:
                </span>{" "}
                <span className="font-mono">grid-cols-1</span>,{" "}
                <span className="font-mono">gap-4</span>
              </li>
              <li>
                <span className="font-semibold text-[--md-sys-color-primary]">
                  Tablet:
                </span>{" "}
                <span className="font-mono">md:grid-cols-6</span>,{" "}
                <span className="font-mono">md:gap-6</span>
              </li>
              <li>
                <span className="font-semibold text-[--md-sys-color-primary]">
                  Desktop:
                </span>{" "}
                <span className="font-mono">lg:grid-cols-12</span>,{" "}
                <span className="font-mono">lg:gap-6</span>
              </li>
            </ul>
          </div>
          <div>
            <div className="mb-2 text-body-large text-[--md-sys-color-on-surface-variant]">
              Example: Responsive grid with sidebar and content
            </div>
            <CodeBlock
              code={`<div className="grid grid-cols-1 gap-4 md:grid-cols-6 md:gap-6 lg:grid-cols-12 lg:gap-6">
  <div className="col-span-1 md:col-span-2 lg:col-span-3">Sidebar</div>
  <div className="col-span-1 md:col-span-4 lg:col-span-9">Content</div>
</div>`}
              language="tsx"
            />
          </div>
        </div>
      </section>

      {/* Breakpoints Table */}
      <section className="!mb-20">
        <h2 className="text-2xl font-bold text-[--md-sys-color-on-background] mb-2">
          Tailwind Breakpoints
        </h2>
        <p className="text-lg text-[--md-sys-color-on-surface-variant] mb-6">
          Tailwind uses a mobile-first breakpoint system. Use the responsive
          prefixes (
          <span className="font-mono bg-[--md-sys-color-outline-variant] px-1 rounded">sm:</span>,{" "}
          <span className="font-mono bg-[--md-sys-color-outline-variant] px-1 rounded">md:</span>, etc.)
          to apply styles at different screen sizes. All utilities are
          mobile-first and apply at the specified breakpoint and above.
        </p>
        <div className="overflow-x-auto">
          <table className="min-w-full text-body-small text-left border border-separate border-spacing-0 rounded-xl overflow-hidden border-[--md-sys-color-outline-variant]">
            <thead>
              <tr className="bg-gradient-to-r from-[--md-sys-color-surface-container] to-[--md-sys-color-surface-container-high]">
                <th className="px-4 py-3 font-semibold text-[--md-sys-color-on-surface]">
                  Breakpoint
                </th>
                <th className="px-4 py-3 font-semibold text-[--md-sys-color-on-surface]">
                  Prefix
                </th>
                <th className="px-4 py-3 font-semibold text-[--md-sys-color-on-surface]">
                  Min Width
                </th>
                <th className="px-4 py-3 font-semibold text-[--md-sys-color-on-surface]">
                  Max Width
                </th>
                <th className="px-4 py-3 font-semibold text-[--md-sys-color-on-surface]">
                  Example Usage
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="even:bg-[--md-sys-color-surface-container-highest] odd:bg-[--md-sys-color-surface-container] transition-colors">
                <td className="px-4 py-3">Small (sm)</td>
                <td className="px-4 py-3">sm:</td>
                <td className="px-4 py-3">640px</td>
                <td className="px-4 py-3">767px</td>
                <td className="px-4 py-3">
                  <span className="font-mono">sm:grid-cols-2</span>
                </td>
              </tr>
              <tr className="even:bg-[--md-sys-color-surface-container-highest] odd:bg-[--md-sys-color-surface-container] transition-colors">
                <td className="px-4 py-3">Medium (md)</td>
                <td className="px-4 py-3">md:</td>
                <td className="px-4 py-3">768px</td>
                <td className="px-4 py-3">1023px</td>
                <td className="px-4 py-3">
                  <span className="font-mono">md:grid-cols-4</span>
                </td>
              </tr>
              <tr className="even:bg-[--md-sys-color-surface-container-highest] odd:bg-[--md-sys-color-surface-container] transition-colors">
                <td className="px-4 py-3">Large (lg)</td>
                <td className="px-4 py-3">lg:</td>
                <td className="px-4 py-3">1024px</td>
                <td className="px-4 py-3">1279px</td>
                <td className="px-4 py-3">
                  <span className="font-mono">lg:grid-cols-6</span>
                </td>
              </tr>
              <tr className="even:bg-[--md-sys-color-surface-container-highest] odd:bg-[--md-sys-color-surface-container] transition-colors">
                <td className="px-4 py-3">Extra Large (xl)</td>
                <td className="px-4 py-3">xl:</td>
                <td className="px-4 py-3">1280px</td>
                <td className="px-4 py-3">1535px</td>
                <td className="px-4 py-3">
                  <span className="font-mono">xl:grid-cols-8</span>
                </td>
              </tr>
              <tr className="even:bg-[--md-sys-color-surface-container-highest] odd:bg-[--md-sys-color-surface-container] transition-colors">
                <td className="px-4 py-3">2XL (2xl)</td>
                <td className="px-4 py-3">2xl:</td>
                <td className="px-4 py-3">1536px</td>
                <td className="px-4 py-3">1919px</td>
                <td className="px-4 py-3">
                  <span className="font-mono">2xl:grid-cols-10</span>
                </td>
              </tr>
              <tr className="even:bg-[--md-sys-color-surface-container-highest] odd:bg-[--md-sys-color-surface-container] transition-colors">
                <td className="px-4 py-3">3XL (Custom)</td>
                <td className="px-4 py-3">3xl:</td>
                <td className="px-4 py-3">1920px</td>
                <td className="px-4 py-3">∞</td>
                <td className="px-4 py-3">
                  <span className="font-mono">3xl:grid-cols-12</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Platform Usage Tabs */}
      <section className="!mb-24">
        <h2 className="text-2xl font-bold text-[--md-sys-color-on-background] mb-2">
          Platform Usage
        </h2>
        <p className="text-lg text-[--md-sys-color-on-surface-variant] mb-6">
          See how layouts adapt for mobile, tablet, and desktop. Each platform
          has unique navigation, spacing, and layout patterns.
        </p>
        <div className="w-full border border-[--md-sys-color-outline-variant] rounded-2xl p-0">
          <div className="flex border-b border-[--md-sys-color-outline-variant]">
            {platformTabs.map((tabObj, idx) => (
              <button
                key={tabObj.label}
                onClick={() => setTab(idx)}
                className={`flex-1 py-3 px-4 text-lg font-medium transition-colors flex items-center justify-center gap-2
                  ${tab === idx
                    ? "bg-[--md-sys-color-primary-container] text-[--md-sys-color-primary]"
                    : "text-[--md-sys-color-on-surface]"
                  }
                  ${idx === 0 && tab === 0 ? "rounded-tl-2xl" : ""}
                  ${idx === platformTabs.length - 1 &&
                    tab === platformTabs.length - 1
                    ? "rounded-tr-2xl"
                    : ""
                  }`}
              >
                {tabObj.icon}
                {tabObj.label}
              </button>
            ))}
          </div>
          <div className="p-8">
            <div className="grid items-stretch grid-cols-1 gap-8 mb-8 md:grid-cols-2">
              {/* Diagram */}
              <div className="flex flex-col items-center justify-center gap-4">
                {platformTabs[tab].diagram}
              </div>
              {/* Tips */}
              <div className="flex flex-col justify-center gap-4">
                <ul className="list-none pl-0 text-[--md-sys-color-on-surface-variant] space-y-4">
                  {platformTabs[tab].tips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-3 text-base">
                      <CheckCircle className="w-5 h-5 mt-1 text-[--md-sys-color-primary]" />{" "}
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="w-full mt-4">
              <CodeBlock code={platformTabs[tab].code} language="tsx" />
            </div>
          </div>
        </div>
      </section>

      {/* Desktop Layout Patterns Section */}
      <section className="!mb-24">
        <h2 className="text-2xl font-bold text-[--md-sys-color-on-background] mb-2">
          Desktop Layout Patterns
        </h2>
        <p className="text-lg text-[--md-sys-color-on-surface-variant] mb-8">
          Here are some common desktop layout options you can build with
          Tailwind CSS. Each pattern includes a diagram and a code snippet for
          quick reference.
        </p>
        <div className="flex flex-col gap-8">
          {/* Sidebar + Content */}
          <div className="flex flex-col w-full gap-4">
            <h4 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-2">
              Sidebar + Content
            </h4>
            <div className="w-full h-32 rounded border border-[--md-sys-color-outline-variant] bg-white flex">
              <div className="w-1/4 h-full bg-[--md-sys-color-primary-container] rounded-l-lg flex items-center justify-center text-label-small text-[--md-sys-color-on-primary-container] font-semibold">
                Sidebar
              </div>
              <div className="flex-1 h-full bg-[--md-sys-color-surface] rounded-r-lg border-l border-dashed border-[--md-sys-color-outline-variant] flex items-center justify-center text-label-small text-[--md-sys-color-on-surface-variant]">
                Content
              </div>
            </div>

            <Accordion
              title="Show Code"
              variant="code"
              defaultExpanded={false}
              className="mt-4"
            >
              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add these imports at the top of your <code>App.tsx</code> page:
              </div>
              <CodeBlock
                language="tsx"
                code={`import React from 'react';
import { Home, Users, Settings, FileText } from 'lucide-react';`}
              />

              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add this complete layout component before the &apos;return&apos;
                statement:
              </div>
              <CodeBlock
                language="tsx"
                code={`const SidebarLayout = () => {
  return (
    <div className="flex min-h-screen bg-[--md-sys-color-surface-container-lowest]">
      {/* Sidebar */}
      <aside className="w-64 bg-[--md-sys-color-surface-container] border-r border-[--md-sys-color-outline-variant]">
        <div className="p-4 border-b border-[--md-sys-color-outline-variant]">
          <h2 className="text-title-large font-semibold text-[--md-sys-color-on-surface]">App Name</h2>
        </div>
        <nav className="p-4">
          <ul className="space-y-2">
            <li>
              <a href="#" className="flex items-center gap-3 px-3 py-2 rounded text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high]">
                <Home className="w-5 h-5" />
                Dashboard
              </a>
            </li>
            <li>
              <a href="#" className="flex items-center gap-3 px-3 py-2 rounded text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-high]">
                <Users className="w-5 h-5" />
                Users
              </a>
            </li>
            <li>
              <a href="#" className="flex items-center gap-3 px-3 py-2 rounded text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-high]">
                <FileText className="w-5 h-5" />
                Reports
              </a>
            </li>
            <li>
              <a href="#" className="flex items-center gap-3 px-3 py-2 rounded text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-high]">
                <Settings className="w-5 h-5" />
                Settings
              </a>
            </li>
          </ul>
        </nav>
      </aside>
      
      {/* Main Content */}
      <main className="flex-1 p-6">
        <div className="bg-[--md-sys-color-surface] rounded p-6 border border-[--md-sys-color-outline-variant]">
          <h1 className="text-2xl font-bold text-[--md-sys-color-on-surface] mb-4">Main Content Area</h1>
          <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
            This is where your main content goes. The sidebar provides navigation 
            while this area displays the primary interface.
          </p>
        </div>
      </main>
    </div>
  );
};`}
              />

              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add this code inside your page, between the{" "}
                <code>&lt;ThemeProvider&gt;</code> tags:
              </div>
              <CodeBlock language="tsx" code={`<SidebarLayout />`} />
            </Accordion>
          </div>

          {/* Sidebar + Content + Right Panel */}
          <div className="flex flex-col w-full gap-4 mt-8">
            <h4 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-2">
              Sidebar + Content + Right Panel
            </h4>
            <div className="w-full h-32 rounded border border-[--md-sys-color-outline-variant] bg-white flex">
              <div className="w-1/5 h-full bg-[--md-sys-color-primary-container] rounded-l-lg flex items-center justify-center text-label-small text-[--md-sys-color-on-primary-container] font-semibold">
                Sidebar
              </div>
              <div className="flex-1 h-full bg-[--md-sys-color-surface] border-x border-dashed border-[--md-sys-color-outline-variant] flex items-center justify-center text-label-small text-[--md-sys-color-on-surface-variant]">
                Content
              </div>
              <div className="w-1/5 h-full bg-[--md-sys-color-primary-container] rounded-r-lg flex items-center justify-center text-label-small text-[--md-sys-color-on-primary-container] font-semibold">
                Panel
              </div>
            </div>

            <Accordion
              title="Show Code"
              variant="code"
              defaultExpanded={false}
              className="mt-4"
            >
              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add these imports at the top of your <code>App.tsx</code> page:
              </div>
              <CodeBlock
                language="tsx"
                code={`import React from 'react';
import { Home, Users, Settings, Bell, Calendar, MessageSquare } from 'lucide-react';`}
              />

              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add this complete layout component before the &apos;return&apos;
                statement:
              </div>
              <CodeBlock
                language="tsx"
                code={`const ThreeColumnLayout = () => {
  return (
    <div className="flex min-h-screen bg-[--md-sys-color-surface-container-lowest]">
      {/* Left Sidebar */}
      <aside className="w-48 bg-[--md-sys-color-surface-container] border-r border-[--md-sys-color-outline-variant]">
        <div className="p-4 border-b border-[--md-sys-color-outline-variant]">
          <h2 className="font-semibold text-[--md-sys-color-on-surface]">Navigation</h2>
        </div>
        <nav className="p-4">
          <ul className="space-y-2">
            <li>
              <a href="#" className="flex items-center gap-3 px-3 py-2 rounded text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high]">
                <Home className="w-4 h-4" />
                Dashboard
              </a>
            </li>
            <li>
              <a href="#" className="flex items-center gap-3 px-3 py-2 rounded text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-high]">
                <Users className="w-4 h-4" />
                Users
              </a>
            </li>
            <li>
              <a href="#" className="flex items-center gap-3 px-3 py-2 rounded text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-high]">
                <Settings className="w-4 h-4" />
                Settings
              </a>
            </li>
          </ul>
        </nav>
      </aside>
      
      {/* Main Content */}
      <main className="flex-1 p-6">
        <div className="bg-[--md-sys-color-surface] rounded p-6 border border-[--md-sys-color-outline-variant]">
          <h1 className="text-2xl font-bold text-[--md-sys-color-on-surface] mb-4">Main Content</h1>
          <p className="text-[--md-sys-color-on-surface-variant] mb-4">
            This is the primary content area. The three-column layout provides 
            maximum information density for complex applications.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-[--md-sys-color-surface-container-low] rounded">
              <h3 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-2">Card 1</h3>
              <p className="text-body-small text-[--md-sys-color-on-surface-variant]">Content goes here</p>
            </div>
            <div className="p-4 bg-[--md-sys-color-surface-container-low] rounded">
              <h3 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-2">Card 2</h3>
              <p className="text-body-small text-[--md-sys-color-on-surface-variant]">Content goes here</p>
            </div>
          </div>
        </div>
      </main>
      
      {/* Right Panel */}
      <aside className="w-48 bg-[--md-sys-color-surface-container] border-l border-[--md-sys-color-outline-variant]">
        <div className="p-4 border-b border-[--md-sys-color-outline-variant]">
          <h2 className="font-semibold text-[--md-sys-color-on-surface]">Activity</h2>
        </div>
        <div className="p-4 space-y-4">
          <div className="flex items-start gap-3">
            <Bell className="w-4 h-4 mt-1 text-[--md-sys-color-primary]" />
            <div>
              <p className="text-body-small text-[--md-sys-color-on-surface]">New notification</p>
              <p className="text-xs text-[--md-sys-color-on-surface-variant]">2 minutes ago</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Calendar className="w-4 h-4 mt-1 text-[--md-sys-color-primary]" />
            <div>
              <p className="text-body-small text-[--md-sys-color-on-surface]">Meeting at 3 PM</p>
              <p className="text-xs text-[--md-sys-color-on-surface-variant]">Today</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MessageSquare className="w-4 h-4 mt-1 text-[--md-sys-color-success]" />
            <div>
              <p className="text-body-small text-[--md-sys-color-on-surface]">New message</p>
              <p className="text-xs text-[--md-sys-color-on-surface-variant]">5 minutes ago</p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};`}
              />

              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add this code inside your page, between the{" "}
                <code>&lt;ThemeProvider&gt;</code> tags:
              </div>
              <CodeBlock language="tsx" code={`<ThreeColumnLayout />`} />
            </Accordion>
          </div>

          {/* Top Nav + Content */}
          <div className="flex flex-col w-full gap-4 mt-8">
            <h4 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-2">
              Top Nav + Content
            </h4>
            <div className="w-full h-32 rounded border border-[--md-sys-color-outline-variant] bg-white flex flex-col">
              <div className="h-10 bg-[--md-sys-color-primary-container] rounded-t-lg flex items-center justify-center text-label-small text-[--md-sys-color-on-primary-container] font-semibold">
                Top Nav
              </div>
              <div className="flex-1 bg-[--md-sys-color-surface] rounded-b-lg border-t border-dashed border-[--md-sys-color-outline-variant] flex items-center justify-center text-label-small text-[--md-sys-color-on-surface-variant]">
                Content
              </div>
            </div>

            <Accordion
              title="Show Code"
              variant="code"
              defaultExpanded={false}
              className="mt-4"
            >
              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add these imports at the top of your <code>App.tsx</code> page:
              </div>
              <CodeBlock
                language="tsx"
                code={`import React from 'react';
import { Menu, Search, User, Bell } from 'lucide-react';`}
              />

              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add this complete layout component before the &apos;return&apos;
                statement:
              </div>
              <CodeBlock
                language="tsx"
                code={`const TopNavLayout = () => {
  return (
    <div className="flex flex-col min-h-screen bg-[--md-sys-color-surface-container-lowest]">
      {/* Top Navigation */}
      <header className="h-16 bg-[--md-sys-color-surface-container] border-b border-[--md-sys-color-outline-variant]">
        <div className="flex items-center justify-between h-full px-6">
          <div className="flex items-center gap-4">
            <button className="p-2 rounded hover:bg-[--md-sys-color-surface-container-high]">
              <Menu className="w-5 h-5 text-[--md-sys-color-on-surface]" />
            </button>
            <h1 className="text-title-large font-semibold text-[--md-sys-color-on-surface]">App Name</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
              <input
                type="text"
                placeholder="Search..."
                className="pl-10 pr-4 py-2 bg-[--md-sys-color-surface-container-low] border border-[--md-sys-color-outline-variant] rounded text-[--md-sys-color-on-surface] placeholder-[--md-sys-color-on-surface-variant] focus:outline-none focus:ring-2 focus:ring-[--md-sys-color-primary]"
              />
            </div>
            
            <button className="p-2 rounded hover:bg-[--md-sys-color-surface-container-high]">
              <Bell className="w-5 h-5 text-[--md-sys-color-on-surface]" />
            </button>
            
            <button className="p-2 rounded hover:bg-[--md-sys-color-surface-container-high]">
              <User className="w-5 h-5 text-[--md-sys-color-on-surface]" />
            </button>
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="flex-1 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-[--md-sys-color-surface] rounded p-6 border border-[--md-sys-color-outline-variant]">
            <h2 className="text-xl font-bold text-[--md-sys-color-on-surface] mb-4">Welcome to Dashboard</h2>
            <p className="text-[--md-sys-color-on-surface-variant] mb-6">
              This layout pattern works great for content-focused applications 
              where the top navigation provides global actions and branding.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="p-6 bg-[--md-sys-color-surface-container-low] rounded border border-[--md-sys-color-outline-variant]">
                <h3 className="font-semibold text-[--md-sys-color-on-surface] mb-2">Stats Card</h3>
                <p className="text-2xl font-bold text-[--md-sys-color-primary] mb-1">1,234</p>
                <p className="text-body-small text-[--md-sys-color-on-surface-variant]">Total Users</p>
              </div>
              
              <div className="p-6 bg-[--md-sys-color-surface-container-low] rounded border border-[--md-sys-color-outline-variant]">
                <h3 className="font-semibold text-[--md-sys-color-on-surface] mb-2">Revenue</h3>
                <p className="text-2xl font-bold text-[--md-sys-color-success] mb-1">$45,678</p>
                <p className="text-body-small text-[--md-sys-color-on-surface-variant]">This Month</p>
              </div>
              
              <div className="p-6 bg-[--md-sys-color-surface-container-low] rounded border border-[--md-sys-color-outline-variant]">
                <h3 className="font-semibold text-[--md-sys-color-on-surface] mb-2">Orders</h3>
                <p className="text-2xl font-bold text-[--md-sys-color-primary] mb-1">892</p>
                <p className="text-body-small text-[--md-sys-color-on-surface-variant]">Pending</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};`}
              />

              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add this code inside your page, between the{" "}
                <code>&lt;ThemeProvider&gt;</code> tags:
              </div>
              <CodeBlock language="tsx" code={`<TopNavLayout />`} />
            </Accordion>
          </div>
        </div>
      </section>
      {/* Best Practices */}
      <section id="best-practices" className="mb-12">
        <SectionHeader
          title="Best Practices"
          description="Follow these best practices to ensure your layouts are robust, accessible, and performant across all platforms."
        />
        <BestPractices
          doItems={[
            { text: "Design mobile-first, then scale up" },
            { text: "Test layouts at all breakpoints" },
            { text: "Use relative units (%, rem, vw/vh)" },
            { text: "Leverage Tailwind’s responsive utilities" },
            { text: "Maintain heading hierarchy and landmarks" },
            { text: "Use semantic HTML and ARIA roles" },
            { text: "Ensure sufficient color contrast" },
          ]}
          dontItems={[
            { text: "Over-nest containers and elements" },
            { text: "Rely on fixed pixel values for layout" },
            { text: "Ignore accessibility and keyboard navigation" },
            { text: "Forget to test on real devices" },
            { text: "Mix unrelated layout patterns in one view" },
            { text: "Use too many breakpoints unnecessarily" },
          ]}
        />
      </section>
      <PageNavigation
        previousPage={{
          title: "Icons",
          path: "/docs/styles/icons",
        }}
        nextPage={{ title: "Avatars", path: "/docs/components/avatars" }}
      />
    </PageContainer>
  );
};

export default LayoutPage;