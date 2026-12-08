import { Shapes } from 'lucide-react';
import React from 'react';

import { PageNavigation } from '../../components/PageNavigation';

export function ShapeMotion() {
  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3 mb-8">
        <Shapes className="w-6 h-6 text-[#FF8201]" />
        <h1 className="text-3xl font-bold text-[#153E6E]">Shape & Motion</h1>
      </div>

      <section className="space-y-6">
        <h2 className="text-headline-medium font-semibold text-[#153E6E]">Overview</h2>
        <p className="text-gray-600">
          Material Design&apos;s shape and motion system uses consistent shapes and animations to create a cohesive and engaging user experience.
          The system is built on a foundation of shape scales and motion patterns.
        </p>
      </section>

      <section className="space-y-6">
        <h2 className="text-headline-medium font-semibold text-[#153E6E]">Shape Scale</h2>
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
          <div className="space-y-6">
            <div>
              <h3 className="text-title-large font-semibold text-[#153E6E] mb-4">Corner Styles</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-white rounded-none border border-gray-200">
                  <p className="text-body-small text-gray-600">None</p>
                </div>
                <div className="p-4 bg-white rounded-sm border border-gray-200">
                  <p className="text-body-small text-gray-600">Small</p>
                </div>
                <div className="p-4 bg-white rounded-md border border-gray-200">
                  <p className="text-body-small text-gray-600">Medium</p>
                </div>
                <div className="p-4 bg-white rounded border border-gray-200">
                  <p className="text-body-small text-gray-600">Large</p>
                </div>
                <div className="p-4 bg-white rounded-xl border border-gray-200">
                  <p className="text-body-small text-gray-600">Extra Large</p>
                </div>
                <div className="p-4 bg-white rounded-full border border-gray-200">
                  <p className="text-body-small text-gray-600">Full</p>
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-title-large font-semibold text-[#153E6E] mb-4">Component Shapes</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-24 h-12 bg-[#FF8201] rounded" />
                  <span className="text-body-small text-gray-600">Buttons</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-24 h-24 bg-[#153E6E] rounded-xl" />
                  <span className="text-body-small text-gray-600">Cards</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-24 h-12 bg-[#FF8201] rounded-full" />
                  <span className="text-body-small text-gray-600">Chips</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-headline-medium font-semibold text-[#153E6E]">Motion & Easing</h2>
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
          <div className="space-y-6">
            <div>
              <h3 className="text-title-large font-semibold text-[#153E6E] mb-4">Duration Scale</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Short</span>
                  <span className="text-gray-600">100ms</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Medium</span>
                  <span className="text-gray-600">200ms</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Long</span>
                  <span className="text-gray-600">300ms</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Extra Long</span>
                  <span className="text-gray-600">400ms</span>
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-title-large font-semibold text-[#153E6E] mb-4">Easing Curves</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Standard</span>
                  <span className="text-gray-600">cubic-bezier(0.2, 0, 0, 1)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Accelerate</span>
                  <span className="text-gray-600">cubic-bezier(0.4, 0, 1, 1)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Decelerate</span>
                  <span className="text-gray-600">cubic-bezier(0, 0, 0.2, 1)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-headline-medium font-semibold text-[#153E6E]">Usage Guidelines</h2>
        <div className="space-y-4">
          <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
            <h3 className="text-title-large font-semibold text-[#153E6E] mb-2">Shape Principles</h3>
            <ul className="list-disc list-inside space-y-2 text-gray-600">
              <li>Use consistent shapes for similar components</li>
              <li>Apply appropriate corner radius based on component size</li>
              <li>Maintain visual hierarchy through shape variation</li>
              <li>Consider touch targets when designing shapes</li>
            </ul>
          </div>
          <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
            <h3 className="text-title-large font-semibold text-[#153E6E] mb-2">Motion Guidelines</h3>
            <ul className="list-disc list-inside space-y-2 text-gray-600">
              <li>Use appropriate duration for different interactions</li>
              <li>Apply easing curves to create natural motion</li>
              <li>Maintain consistent motion patterns</li>
              <li>Consider accessibility when using motion</li>
            </ul>
          </div>
        </div>
      </section>

      <PageNavigation
        previousPage={{
          title: "Layout Grid",
          path: "/docs/foundations/layout-grid"
        }}
        nextPage={{
          title: "Elevation",
          path: "/docs/foundations/elevation"
        }}
      />
    </div>
  );
} 