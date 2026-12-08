import { BarChart, Copy, LineChart, Palette, PieChart } from 'lucide-react';
import { useState } from 'react';

import { BestPractices } from '../../components/BestPractices';
import { Card, SectionHeader } from '../../index';
import { PageHeader } from '../../components/PageHeader';
import { PageNavigation } from '../../components/PageNavigation';
import { CodeBlock } from '../../components/CodeBlock';

const DynamicColor = () => {
  // Fixed colors - no user selection allowed
  const baseColor = '#153E6E'; // ReactorCX Navy (Primary)
  const secondaryColor = '#FF8201'; // ReactorCX Orange (Secondary)
  const [paletteSize, setPaletteSize] = useState(5);

  {/* Enhanced color conversion utilities */ }
  const hexToHSL = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return { h: 0, s: 0, l: 0 };

    const r = parseInt(result[1], 16) / 255;
    const g = parseInt(result[2], 16) / 255;
    const b = parseInt(result[3], 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s;
    const l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }

    return { h: h * 360, s: s * 100, l: l * 100 };
  };

  const hslToHex = (h: number, s: number, l: number) => {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;
    const f = (n: number) => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  };

  const generateChartPalette = (baseColor: string, secondaryColor: string, size: number) => {
    const baseHSL = hexToHSL(baseColor);
    const secondaryHSL = hexToHSL(secondaryColor);

    {/* Sequential: Monochromatic scale based on primary color */ }
    const sequential = Array.from({ length: size }, (_, i) => {
      {/* Use a better distribution to avoid hitting limits too quickly */ }
      const ratio = i / (size - 1);
      const saturation = Math.max(20, baseHSL.s - (ratio * 40)); // Gradual saturation decrease
      const lightness = Math.max(15, Math.min(95, baseHSL.l + (ratio * 70))); // Better lightness distribution

      return {
        name: `Sequential ${i + 1}`,
        color: hslToHex(baseHSL.h, saturation, lightness)
      };
    });

    {/* Diverging: Blend between primary and secondary colors with proper progression */ }
    const diverging = Array.from({ length: size }, (_, i) => {
      const ratio = i / (size - 1);
      {/* Ensure proper color progression from blue to orange */ }
      const h = baseHSL.h + (secondaryHSL.h - baseHSL.h) * ratio;
      const s = baseHSL.s + (secondaryHSL.s - baseHSL.s) * ratio;
      const l = baseHSL.l + (secondaryHSL.l - baseHSL.l) * ratio;
      return {
        name: `Diverging ${i + 1}`,
        color: hslToHex(h, s, l)
      };
    });

    {/* Categorical: Generate distinct colors using both primary and secondary as base points */ }
    const categorical = Array.from({ length: size }, (_, i) => {
      if (i === 0) {
        {/* First color: Primary color */ }
        return {
          name: `Category ${i + 1}`,
          color: baseColor
        };
      } else if (i === 1) {
        {/* Second color: Secondary color */ }
        return {
          name: `Category ${i + 1}`,
          color: secondaryColor
        };
      } else {
        {/* Remaining colors: Generate from both base colors using golden ratio */ }
        const goldenRatio = 0.618033988749895;
        const baseHue = baseHSL.h;
        const secondaryHue = secondaryHSL.h;

        {/* Alternate between primary and secondary color spaces */ }
        const isPrimaryBased = i % 2 === 0;
        const baseHueForThis = isPrimaryBased ? baseHue : secondaryHue;
        const baseSaturation = isPrimaryBased ? baseHSL.s : secondaryHSL.s;
        const baseLightness = isPrimaryBased ? baseHSL.l : secondaryHSL.l;

        const hue = (baseHueForThis + (i * 360 * goldenRatio)) % 360;
        const saturation = Math.min(90, Math.max(30, baseSaturation + (i % 3 ? 10 : -10)));
        const lightness = Math.min(70, Math.max(40, baseLightness + (i % 2 ? 5 : -5)));

        return {
          name: `Category ${i + 1}`,
          color: hslToHex(hue, saturation, lightness)
        };
      }
    });

    return { sequential, diverging, categorical };
  };

  const palettes = generateChartPalette(baseColor, secondaryColor, paletteSize);

  {/* Sample data for chart examples - dynamically adjusted based on palette size */ }
  const sampleData = {
    sales: [
      { month: 'Jan', sales: 12000, target: 10000 },
      { month: 'Feb', sales: 15000, target: 12000 },
      { month: 'Mar', sales: 18000, target: 15000 },
      { month: 'Apr', sales: 22000, target: 18000 },
      { month: 'May', sales: 25000, target: 20000 },
    ].slice(0, paletteSize),
    categories: [
      { category: 'Electronics', value: 35 },
      { category: 'Clothing', value: 25 },
      { category: 'Books', value: 20 },
      { category: 'Home', value: 15 },
      { category: 'Sports', value: 5 },
      { category: 'Food', value: 12 },
      { category: 'Travel', value: 8 },
      { category: 'Health', value: 18 },
      { category: 'Education', value: 10 },
      { category: 'Entertainment', value: 7 },
    ].slice(0, paletteSize).map((item, index) => ({
      ...item,
      color: palettes.categorical[index]?.color || palettes.categorical[0]?.color || baseColor
    })),
    performance: [
      { metric: 'Revenue', value: 85, target: 100 },
      { metric: 'Growth', value: 92, target: 100 },
      { metric: 'Efficiency', value: 78, target: 100 },
      { metric: 'Quality', value: 95, target: 100 },
      { metric: 'Satisfaction', value: 88, target: 100 },
      { metric: 'Innovation', value: 82, target: 100 },
      { metric: 'Collaboration', value: 90, target: 100 },
      { metric: 'Adaptability', value: 75, target: 100 },
      { metric: 'Leadership', value: 87, target: 100 },
      { metric: 'Execution', value: 93, target: 100 },
    ].slice(0, paletteSize)
  };

  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
            title="Dynamic Color" 
            description="Generate dynamic color palettes and visualize them in real-time for your data visualizations and brand applications."
            icon={<Palette />}
          />
      

      <div className="flex flex-col gap-8 2xl:flex-row">
        <div className="flex-1 min-w-0">

          {/* Brand Color Palette */}
          <section className="mb-12">
            <SectionHeader title="Brand Color Palette" />

            <Card className="mb-8">
              <div className="p-6">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <label className="block text-body-small text-[--md-sys-color-on-surface-variant]">Primary Color</label>
                      <div className="flex items-center gap-4">
                        <div
                          className="w-12 h-12 rounded"
                          style={{ backgroundColor: baseColor }}
                        />
                        <div>
                          <p className="text-[--md-sys-color-on-surface] font-medium">ReactorCX Navy</p>
                          <p className="text-body-small text-[--md-sys-color-on-surface-variant]">{baseColor}</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <label className="block text-body-small text-[--md-sys-color-on-surface-variant]">Secondary Color</label>
                      <div className="flex items-center gap-4">
                        <div
                          className="w-12 h-12 rounded"
                          style={{ backgroundColor: secondaryColor }}
                        />
                        <div>
                          <p className="text-[--md-sys-color-on-surface] font-medium">ReactorCX Orange</p>
                          <p className="text-body-small text-[--md-sys-color-on-surface-variant]">{secondaryColor}</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <label className="block text-body-small text-[--md-sys-color-on-surface-variant]">Palette Size</label>
                      <input
                        type="range"
                        min="3"
                        max="10"
                        value={paletteSize}
                        onChange={(e) => setPaletteSize(parseInt(e.target.value))}
                        className="w-full"
                      />
                      <span className="text-body-small text-[--md-sys-color-on-surface-variant]">{paletteSize} colors</span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-md font-medium text-[--md-sys-color-on-surface] mb-4">Chart Types & Usage Guidelines</h3>
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <BarChart className="w-5 h-5 text-[--md-sys-color-primary] mt-0.5" />
                        <div>
                          <span className="text-body-small text-[--md-sys-color-on-surface] font-medium">Bar Charts</span>
                          <p className="text-xs text-[--md-sys-color-on-surface-variant]">Use Sequential palettes for showing progression, trends, or intensity levels. Perfect for sales data, performance metrics, and time-series comparisons.</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <PieChart className="w-5 h-5 text-[--md-sys-color-primary] mt-0.5" />
                        <div>
                          <span className="text-body-small text-[--md-sys-color-on-surface] font-medium">Pie Charts</span>
                          <p className="text-xs text-[--md-sys-color-on-surface-variant]">Use Categorical palettes for distinct segments. Ideal for market share, demographic breakdowns, and composition analysis.</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <LineChart className="w-5 h-5 text-[--md-sys-color-primary] mt-0.5" />
                        <div>
                          <span className="text-body-small text-[--md-sys-color-on-surface] font-medium">Line Charts</span>
                          <p className="text-xs text-[--md-sys-color-on-surface-variant]">Use Diverging palettes for comparison against benchmarks or showing positive/negative deviations from a center point.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </section>

          {/* Generated Palettes */}
          <section className="mb-12">
            <SectionHeader title="Generated Palettes" />

            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {/* Sequential Palette */}
              <Card className="mb-8">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">Sequential</h3>
                    <button
                      className="p-2 hover:bg-[--md-sys-color-surface-container-high] rounded"
                      onClick={() => navigator.clipboard.writeText(JSON.stringify(palettes.sequential.map(c => c.color)))}
                    >
                      <Copy className="w-4 h-4 text-[--md-sys-color-primary]" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {palettes.sequential.map((color, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded"
                          style={{ backgroundColor: color.color }}
                        />
                        <code className="text-xs text-[--md-sys-color-on-surface-variant]">{color.color}</code>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              {/* Diverging Palette */}
              <Card className="mb-8">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">Diverging</h3>
                    <button
                      className="p-2 hover:bg-[--md-sys-color-surface-container-high] rounded"
                      onClick={() => navigator.clipboard.writeText(JSON.stringify(palettes.diverging.map(c => c.color)))}
                    >
                      <Copy className="w-4 h-4 text-[--md-sys-color-primary]" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {palettes.diverging.map((color, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded"
                          style={{ backgroundColor: color.color }}
                        />
                        <code className="text-xs text-[--md-sys-color-on-surface-variant]">{color.color}</code>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              {/* Categorical Palette */}
              <Card className="mb-8">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">Categorical</h3>
                    <button
                      className="p-2 hover:bg-[--md-sys-color-surface-container-high] rounded"
                      onClick={() => navigator.clipboard.writeText(JSON.stringify(palettes.categorical.map(c => c.color)))}
                    >
                      <Copy className="w-4 h-4 text-[--md-sys-color-primary]" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {palettes.categorical.map((color, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded"
                          style={{ backgroundColor: color.color }}
                        />
                        <code className="text-xs text-[--md-sys-color-on-surface-variant]">{color.color}</code>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>
          </section>

          {/* Chart Examples with Visual Representation */}
          <section className="mb-12">
            <SectionHeader title="Chart Examples with Data" />

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              {/* Sequential Example - Bar Chart */}
              <Card className="mb-8">
                <div className="p-6">
                  <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4 flex items-center gap-2">
                    <BarChart className="w-4 h-4" />
                    Sequential - Sales Progression
                  </h3>
                  <div className="space-y-3">
                    {sampleData.sales.map((item, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className="w-16 text-label-small text-[--md-sys-color-on-surface-variant]">{item.month}</div>
                        <div className="flex-1 bg-[--md-sys-color-surface] rounded-full h-6 relative">
                          <div
                            className="h-6 rounded-full transition-all duration-300"
                            style={{
                              backgroundColor: palettes.sequential[index].color,
                              width: `${(item.sales / 25000) * 100}%`
                            }}
                          />
                          <div className="absolute inset-0 flex items-center justify-center text-label-small font-medium text-[--md-sys-color-on-surface]">
                            ${(item.sales / 1000).toFixed(0)}k
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              {/* Categorical Example - Pie Chart */}
              <Card className="mb-8">
                <div className="p-6">
                  <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4 flex items-center gap-2">
                    <PieChart className="w-4 h-4" />
                    Categorical - Market Share
                  </h3>
                  <div className="space-y-2">
                    {sampleData.categories.map((item, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div
                          className="w-4 h-4 rounded"
                          style={{ backgroundColor: item.color }}
                        />
                        <div className="flex-1 text-body-small text-[--md-sys-color-on-surface]">{item.category}</div>
                        <div className="text-body-small font-medium text-[--md-sys-color-on-surface]">{item.value}%</div>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              {/* Diverging Example - Performance Metrics */}
              <Card className="mb-8 md:col-span-2">
                <div className="p-6">
                  <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4 flex items-center gap-2">
                    <LineChart className="w-4 h-4" />
                    Diverging - Performance vs Target
                  </h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
                    {sampleData.performance.map((item, index) => (
                      <div key={index} className="text-center">
                        <div className="text-body-small text-[--md-sys-color-on-surface-variant] mb-2">{item.metric}</div>
                        <div className="relative w-16 h-16 mx-auto">
                          <svg className="w-16 h-16 transform -rotate-90">
                            <circle
                              cx="32"
                              cy="32"
                              r="28"
                              stroke="#e5e7eb"
                              strokeWidth="4"
                              fill="none"
                            />
                            <circle
                              cx="32"
                              cy="32"
                              r="28"
                              stroke={palettes.diverging[index].color}
                              strokeWidth="4"
                              fill="none"
                              strokeDasharray={`${2 * Math.PI * 28}`}
                              strokeDashoffset={`${2 * Math.PI * 28 * (1 - item.value / 100)}`}
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center text-body-small font-medium text-[--md-sys-color-on-surface]">
                            {item.value}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>
          </section>

          {/* Implementation Guide */}
          <section className="mb-12">
            <SectionHeader title="Implementation Guide" />

            <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
              <strong>Note:</strong> These code examples are for illustration purposes only and may require adaptation to work with your specific chart library and project structure.
            </div>

            <Card className="mb-8">
              <div className="p-6">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">Chart Library Integration Examples</h3>
                <div className="space-y-6">
                  <div>
                    <h4 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-2">Chart.js</h4>
                    <CodeBlock
                      language="tsx"
                      code={`const chartConfig = {
  data: {
    datasets: [{
      data: [12, 19, 3, 5, 2],
      backgroundColor: ${JSON.stringify(palettes.categorical.map(c => c.color))},
    }]
  }
};`}
                    />
                  </div>
                  <div>
                    <h4 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-2">D3.js</h4>
                    <CodeBlock
                      language="tsx"
                      code={`const colorScale = d3.scaleOrdinal()
  .domain(data.map(d => d.category))
  .range(${JSON.stringify(palettes.categorical.map(c => c.color))});`}
                    />
                  </div>
                  <div>
                    <h4 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-2">Recharts</h4>
                    <CodeBlock
                      language="tsx"
                      code={`<BarChart data={data}>
  <Bar dataKey="value" fill="${palettes.sequential[0].color}" />
</BarChart>`}
                    />
                  </div>
                </div>
              </div>
            </Card>
          </section>

          {/* Best Practices */}
          <section className="mb-12">
            <SectionHeader title="Best Practices" description="Guidelines for using the dynamic color with proper accessibility and user experience." variant="h2" />
            <BestPractices
              variant="simple"
              doItems={[
                {
                  text: "Use appropriate color palette for the chart type",
                },
                { text: "Keep the chart clear, concise, and actionable" },
                { text: "Provide sufficient context for the chart" },
                { text: "Use consistent positioning and styling" },
              ]}
              dontItems={[
                {
                  text: "Don't overuse color for non-critical information",
                },
                { text: "Avoid stacking too many colors at once" },
                { text: "Avoid colors that block important content" },
                { text: "Avoid low-contrast colors that are hard to read" },
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Variables",
              path: "/docs/customization/variables",
            }}
            nextPage={{
              title: "Best Practices",
              path: "/docs/development/best-practices",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default DynamicColor;