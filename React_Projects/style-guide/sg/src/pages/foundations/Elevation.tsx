import { Layers } from 'lucide-react';
import React from 'react';

import { PageNavigation } from '../../components/PageNavigation';

export function Elevation() {
  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3 mb-8">
        <Layers className="w-6 h-6 text-[#FF8201]" />
        <h1 className="text-3xl font-bold text-[#153E6E]">Elevation</h1>
      </div>

      <section className="space-y-6">
        <h2 className="text-headline-medium font-semibold text-[#153E6E]">Overview</h2>
        <p className="text-gray-600">
          Material Design&apos;s elevation system uses shadows to create a sense of depth and hierarchy in your UI.
          The system is built on a foundation of elevation levels, each with specific shadow properties.
        </p>
      </section>

      <section className="space-y-6">
        <h2 className="text-headline-medium font-semibold text-[#153E6E]">Elevation Levels</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[0, 1, 2, 3, 4, 5].map((level) => (
            <div
              key={level}
              className={`bg-white p-6 rounded-xl ${
                level === 0
                  ? 'border border-gray-200'
                  : 'shadow-[0_1px_2px_0_rgba(0,0,0,0.3),0_1px_3px_1px_rgba(0,0,0,0.15)]'
              }`}
            >
              <h3 className="text-title-large font-semibold text-[#153E6E] mb-2">Level {level}</h3>
              <p className="text-body-small text-gray-600 mb-4">
                {level === 0
                  ? 'No elevation'
                  : `Elevation with ${level}dp shadow`}
              </p>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-body-small text-gray-600">X Offset</span>
                  <span className="text-body-small font-medium">0px</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-body-small text-gray-600">Y Offset</span>
                  <span className="text-body-small font-medium">{level}px</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-body-small text-gray-600">Blur</span>
                  <span className="text-body-small font-medium">{level * 2}px</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-headline-medium font-semibold text-[#153E6E]">Shadows</h2>
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
          <div className="space-y-6">
            <div>
              <h3 className="text-title-large font-semibold text-[#153E6E] mb-4">Shadow Properties</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Ambient Shadow</span>
                  <span className="text-gray-600">0px 1px 3px rgba(0, 0, 0, 0.15)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Key Shadow</span>
                  <span className="text-gray-600">0px 1px 2px rgba(0, 0, 0, 0.3)</span>
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-title-large font-semibold text-[#153E6E] mb-4">Shadow Examples</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-white rounded shadow-[0_1px_2px_0_rgba(0,0,0,0.3),0_1px_3px_1px_rgba(0,0,0,0.15)]">
                  <p className="text-body-small text-gray-600">Default Shadow</p>
                </div>
                <div className="p-4 bg-white rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.3),0_2px_6px_2px_rgba(0,0,0,0.15)]">
                  <p className="text-body-small text-gray-600">Elevated Shadow</p>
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
            <h3 className="text-title-large font-semibold text-[#153E6E] mb-2">Elevation Principles</h3>
            <ul className="list-disc list-inside space-y-2 text-gray-600">
              <li>Use elevation to create visual hierarchy</li>
              <li>Apply consistent elevation levels for similar components</li>
              <li>Use higher elevation for interactive elements</li>
              <li>Maintain proper contrast between elevated surfaces</li>
            </ul>
          </div>
          <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
            <h3 className="text-title-large font-semibold text-[#153E6E] mb-2">Shadow Guidelines</h3>
            <ul className="list-disc list-inside space-y-2 text-gray-600">
              <li>Use ambient shadows for subtle depth</li>
              <li>Apply key shadows for stronger elevation</li>
              <li>Maintain consistent shadow properties</li>
              <li>Consider accessibility when using shadows</li>
            </ul>
          </div>
        </div>
      </section>

      <PageNavigation
        previousPage={{
          title: "Shape & Motion",
          path: "/docs/foundations/shape-motion"
        }}
        nextPage={{
          title: "Color System",
          path: "/docs/foundations/color-system"
        }}
      />
    </div>
  );
} 