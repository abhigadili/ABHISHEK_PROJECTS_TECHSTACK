import { Grid } from 'lucide-react';
import React from 'react';

import { PageNavigation } from '../../components/PageNavigation';

export function LayoutGrid() {
  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3 mb-8">
        <Grid className="w-6 h-6 text-[#FF8201]" />
        <h1 className="text-3xl font-bold text-[#153E6E]">Layout & Grid</h1>
      </div>

      <section className="space-y-6">
        <h2 className="text-headline-medium font-semibold text-[#153E6E]">Overview</h2>
        <p className="text-gray-600">
          Material Design&apos;s layout system uses a responsive grid to create consistent, meaningful layouts throughout your UI.
          The system is built on a foundation of breakpoints, spacing, and alignment principles.
        </p>
      </section>

      <section className="space-y-6">
        <h2 className="text-headline-medium font-semibold text-[#153E6E]">Grid System</h2>
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
          <div className="space-y-6">
            <div>
              <h3 className="text-title-large font-semibold text-[#153E6E] mb-4">12-Column Grid</h3>
              <div className="grid grid-cols-12 gap-4">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="h-12 bg-[#FF8201]/10 border border-[#FF8201]/20 rounded flex items-center justify-center">
                    <span className="text-body-small text-[#FF8201]">{i + 1}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-title-large font-semibold text-[#153E6E] mb-4">Grid Examples</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="h-24 bg-[#153E6E]/10 border border-[#153E6E]/20 rounded flex items-center justify-center">
                      <span className="text-body-small text-[#153E6E]">Grid Item {i + 1}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-headline-medium font-semibold text-[#153E6E]">Breakpoints</h2>
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">Mobile</span>
              <span className="text-gray-600">0 - 599px</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium">Tablet</span>
              <span className="text-gray-600">600px - 904px</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium">Desktop</span>
              <span className="text-gray-600">905px - 1239px</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium">Large Desktop</span>
              <span className="text-gray-600">1240px and up</span>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-headline-medium font-semibold text-[#153E6E]">Spacing</h2>
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">Base Unit</span>
              <span className="text-gray-600">4px</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-4">
                <div className="w-4 h-4 bg-[#FF8201] rounded" />
                <span className="text-body-small">4px</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 bg-[#FF8201] rounded" />
                <span className="text-body-small">8px</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#FF8201] rounded" />
                <span className="text-body-small">12px</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-[#FF8201] rounded" />
                <span className="text-body-small">16px</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 bg-[#FF8201] rounded" />
                <span className="text-body-small">24px</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-headline-medium font-semibold text-[#153E6E]">Usage Guidelines</h2>
        <div className="space-y-4">
          <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
            <h3 className="text-title-large font-semibold text-[#153E6E] mb-2">Layout Principles</h3>
            <ul className="list-disc list-inside space-y-2 text-gray-600">
              <li>Use the 12-column grid for consistent layouts</li>
              <li>Maintain proper spacing between elements</li>
              <li>Follow breakpoint guidelines for responsive design</li>
              <li>Use appropriate alignment for different content types</li>
            </ul>
          </div>
          <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
            <h3 className="text-title-large font-semibold text-[#153E6E] mb-2">Responsive Design</h3>
            <ul className="list-disc list-inside space-y-2 text-gray-600">
              <li>Design for mobile-first approach</li>
              <li>Use breakpoints to adapt layouts</li>
              <li>Maintain consistent spacing across devices</li>
              <li>Ensure proper content hierarchy on all screen sizes</li>
            </ul>
          </div>
        </div>
      </section>

      <PageNavigation
        previousPage={{
          title: "Icons",
          path: "/docs/foundations/icons"
        }}
        nextPage={{
          title: "Typography",
          path: "/docs/foundations/typography"
        }}
      />
    </div>
  );
} 