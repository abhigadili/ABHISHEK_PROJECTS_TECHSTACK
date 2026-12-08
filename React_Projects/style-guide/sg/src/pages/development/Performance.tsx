import {
  Gauge,
  CheckCircle,
  TrendingUp,
  Monitor,
  Code,
  Settings,
} from "lucide-react";
import React from "react";

import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Card, CardContent } from "../../components/common/Card/Card";
import { Chip } from "../../components/common/Chip/Chip";
import { SectionHeader } from "../../components/common/SectionHeader";
import { PageHeader } from "../../components/PageHeader";
import { PageNavigation } from "../../components/PageNavigation";

const PerformanceGuidelines: React.FC = () => {
  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
            title="Performance" 
            description="Comprehensive performance optimization strategies with specific thresholds, measurement tools, and implementation techniques for fast, responsive applications."
            icon={<Gauge />}
          />

      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0">
          {/* Overview */}
          <section id="overview" className="mb-12">
            <SectionHeader title="Overview" />
            <Card>
              <CardContent>
                <div className="space-y-6">
                  <p className="text-[--md-sys-color-on-surface] text-lg">
                    Performance is critical for user experience and business
                    success. This guide covers six key optimization areas that
                    directly impact user satisfaction and conversion rates.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="p-4 border border-[--md-sys-color-outline-variant] rounded">
                      <TrendingUp className="w-6 h-6 text-[--md-sys-color-primary] mb-2" />
                      <h3 className="font-semibold text-[--md-sys-color-on-surface] mb-1">
                        Initial Load Time & FCP
                      </h3>
                      <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                        Target: &lt; 1.8s FCP
                      </p>
                    </div>
                    <div className="p-4 border border-[--md-sys-color-outline-variant] rounded">
                      <CheckCircle className="w-6 h-6 text-[--md-sys-color-primary] mb-2" />
                      <h3 className="font-semibold text-[--md-sys-color-on-surface] mb-1">
                        Time to Interactive (TTI)
                      </h3>
                      <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                        Target: &lt; 3.8s TTI
                      </p>
                    </div>
                    <div className="p-4 border border-[--md-sys-color-outline-variant] rounded">
                      <Code className="w-6 h-6 text-[--md-sys-color-primary] mb-2" />
                      <h3 className="font-semibold text-[--md-sys-color-on-surface] mb-1">
                        Bundle Size & Code Splitting
                      </h3>
                      <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                        Target: &lt; 250KB initial bundle
                      </p>
                    </div>
                    <div className="p-4 border border-[--md-sys-color-outline-variant] rounded">
                      <Monitor className="w-6 h-6 text-[--md-sys-color-primary] mb-2" />
                      <h3 className="font-semibold text-[--md-sys-color-on-surface] mb-1">
                        Image & Asset Optimization
                      </h3>
                      <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                        Target: &lt; 1MB total assets
                      </p>
                    </div>
                    <div className="p-4 border border-[--md-sys-color-outline-variant] rounded">
                      <Settings className="w-6 h-6 text-[--md-sys-color-primary] mb-2" />
                      <h3 className="font-semibold text-[--md-sys-color-on-surface] mb-1">
                        API Response Time & Caching
                      </h3>
                      <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                        Target: &lt; 200ms API response
                      </p>
                    </div>
                    <div className="p-4 border border-[--md-sys-color-outline-variant] rounded">
                      <Gauge className="w-6 h-6 text-[--md-sys-color-primary] mb-2" />
                      <h3 className="font-semibold text-[--md-sys-color-on-surface] mb-1">
                        Rendering Performance
                      </h3>
                      <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                        Target: 60fps interactions
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Initial Load Time & FCP */}
          <section id="load-time" className="mb-12">
            <SectionHeader title="Initial Load Time & First Contentful Paint (FCP)" />
            <Card>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-start gap-3 p-4 bg-[--md-sys-color-primary-container] rounded">
                    <TrendingUp className="w-5 h-5 text-[--md-sys-color-on-primary-container] mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-[--md-sys-color-on-primary-container] mb-1">
                        Performance Thresholds
                      </h3>
                      <ul className="text-body-small text-[--md-sys-color-on-primary-container] space-y-1">
                        <li>
                          <strong>Good:</strong> FCP &lt; 1.8 seconds
                        </li>
                        <li>
                          <strong>Needs Improvement:</strong> FCP 1.8-3.0
                          seconds
                        </li>
                        <li>
                          <strong>Poor:</strong> FCP &gt; 3.0 seconds
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-3">
                      How to Measure Current Status
                    </h3>
                    <div className="space-y-4">
                      <div className="mb-3 p-3 bg-[--md-sys-color-primary-container] rounded">
                        <p className="text-body-small text-[--md-sys-color-on-primary-container]">
                          <strong>Note:</strong> This code snippet is for
                          demonstration purposes. Copy-pasting directly won't
                          work - you'll need to adapt imports, dependencies, and
                          integrate with your existing project structure.
                        </p>
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`{/* Measure FCP in your React app */}
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

function measureWebVitals() {
  getFCP((metric) => {
    console.log('FCP:', metric.value, 'ms');
    
    {/* Send to analytics */}
    if (window.gtag) {
      window.gtag('event', 'web_vitals', {
        event_category: 'Web Vitals',
        event_label: metric.name,
        value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
        non_interaction: true,
      });
    }
  });
}

{/* Call this in your main App component */}
export default function App() {
  useEffect(() => {
    measureWebVitals();
  }, []);

  return <YourAppContent />;
}`}
                      />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-3">
                      Optimization Techniques
                    </h3>
                    <div className="space-y-4">
                      <div className="mb-3 p-3 bg-[--md-sys-color-primary-container] rounded">
                        <p className="text-body-small text-[--md-sys-color-on-primary-container]">
                          <strong>Note:</strong> This code snippet is for
                          demonstration purposes. Copy-pasting directly won't
                          work - you'll need to adapt imports, dependencies, and
                          integrate with your existing project structure.
                        </p>
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`{/* Optimized image loading for better FCP */}
import { useState, useEffect } from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  priority?: boolean;
}

export const OptimizedImage: React.FC<OptimizedImageProps> = ({ 
  src, alt, width, height, priority = false 
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.src = src;
    img.onload = () => setIsLoaded(true);
    img.onerror = () => setError(true);
  }, [src]);

  return (
    <div className="relative" style={{ width, height }}>
      {!isLoaded && !error && (
        <div 
          className="absolute inset-0 bg-[--md-sys-color-surface-container-high] animate-pulse rounded"
          style={{ width, height }}
        />
      )}
      {!error && (
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          className={\`w-full h-auto transition-opacity duration-300 \${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }\`}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
        />
      )}
      {error && (
        <div className="flex items-center justify-center h-full bg-[--md-sys-color-error-container] text-[--md-sys-color-on-error-container]">
          Failed to load image
        </div>
      )}
    </div>
  );
};`}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Time to Interactive */}
          <section id="interactivity" className="mb-12">
            <SectionHeader title="Time to Interactive (TTI)" />
            <Card>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-start gap-3 p-4 bg-[--md-sys-color-secondary-container] rounded">
                    <CheckCircle className="w-5 h-5 text-[--md-sys-color-on-secondary-container] mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-[--md-sys-color-on-secondary-container] mb-1">
                        TTI Thresholds
                      </h3>
                      <ul className="text-body-small text-[--md-sys-color-on-secondary-container] space-y-1">
                        <li>
                          <strong>Good:</strong> TTI &lt; 3.8 seconds
                        </li>
                        <li>
                          <strong>Needs Improvement:</strong> TTI 3.8-7.3
                          seconds
                        </li>
                        <li>
                          <strong>Poor:</strong> TTI &gt; 7.3 seconds
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-3">
                      Implementation: Code Splitting for Better TTI
                    </h3>
                    <div className="space-y-4">
                      <div className="mb-3 p-3 bg-[--md-sys-color-primary-container] rounded">
                        <p className="text-body-small text-[--md-sys-color-on-primary-container]">
                          <strong>Note:</strong> This code snippet is for
                          demonstration purposes. Copy-pasting directly won't
                          work - you'll need to adapt imports, dependencies, and
                          integrate with your existing project structure.
                        </p>
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`{/* Implement code splitting with React Router */}
import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ProgressIndicator } from '@lm-org/rds';

{/* Lazy load pages for better TTI */}
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Settings = lazy(() => import('./pages/Settings'));
const Profile = lazy(() => import('./pages/Profile'));
const Reports = lazy(() => import('./pages/Reports'));

{/* Loading fallback component */}
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-64">
    <div className="text-center space-y-4">
      <ProgressIndicator value={100} />
      <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">Loading page...</p>
    </div>
  </div>
);

export const AppRoutes = () => {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/reports" element={<Reports />} />
      </Routes>
    </Suspense>
  );
};`}
                      />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-3">
                      Event Handler Optimization
                    </h3>
                    <div className="space-y-4">
                      <div className="mb-3 p-3 bg-[--md-sys-color-primary-container] rounded">
                        <p className="text-body-small text-[--md-sys-color-on-primary-container]">
                          <strong>Note:</strong> This code snippet is for
                          demonstration purposes. Copy-pasting directly won't
                          work - you'll need to adapt imports, dependencies, and
                          integrate with your existing project structure.
                        </p>
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`{/* Optimize event handlers to prevent blocking */}
import { useState, useCallback, useMemo } from 'react';
import { debounce } from 'lodash';

interface SearchProps {
  onSearch: (query: string) => void;
  placeholder?: string;
}

export const DebouncedSearch: React.FC<SearchProps> = ({ onSearch, placeholder }) => {
  const [query, setQuery] = useState('');

  {/* Debounce search to prevent excessive API calls */}
  const debouncedSearch = useMemo(
    () => debounce((searchQuery: string) => {
      onSearch(searchQuery);
    }, 300),
    [onSearch]
  );

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    debouncedSearch(value);
  }, [debouncedSearch]);

  return (
    <input
      type="text"
      value={query}
      onChange={handleInputChange}
      placeholder={placeholder}
      className="w-full px-3 py-2 border border-[--md-sys-color-outline-variant] rounded focus:outline-none focus:ring-2 focus:ring-[--md-sys-color-primary]"
    />
  );
};`}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Bundle Size & Code Splitting */}
          <section id="bundle-optimization" className="mb-12">
            <SectionHeader title="Bundle Size & Code Splitting" />
            <Card>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-start gap-3 p-4 bg-[--md-sys-color-success-container] rounded">
                    <Code className="w-5 h-5 text-[--md-sys-color-on-success-container] mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-[--md-sys-color-on-success-container] mb-1">
                        Bundle Size Targets
                      </h3>
                      <ul className="text-body-small text-[--md-sys-color-on-success-container] space-y-1">
                        <li>
                          <strong>Initial Bundle:</strong> &lt; 250KB gzipped
                        </li>
                        <li>
                          <strong>Total Bundle:</strong> &lt; 1MB gzipped
                        </li>
                        <li>
                          <strong>Chunk Size:</strong> &lt; 50KB per lazy chunk
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-3">
                      How to Check Current Bundle Size
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Chip
                          color="secondary"
                          size="small"
                          label="Configuration"
                        />
                        <span className="text-body-small text-[--md-sys-color-on-surface-variant]">
                          Webpack Bundle Analyzer setup
                        </span>
                      </div>
                      <div className="mb-3 p-3 bg-[--md-sys-color-primary-container] rounded">
                        <p className="text-body-small text-[--md-sys-color-on-primary-container]">
                          <strong>Note:</strong> This configuration example is
                          for demonstration purposes. Copy-pasting directly
                          won't work - you'll need to adapt paths, package
                          names, and integrate with your existing build setup.
                        </p>
                      </div>
                      <CodeBlock
                        language="bash"
                        code={`{/* Install webpack bundle analyzer */}
npm install --save-dev webpack-bundle-analyzer

{/* Add to package.json scripts */}
"analyze": "npm run build && npx webpack-bundle-analyzer build/static/js/*.js"

{/* Run analysis */}
npm run analyze

{/* For Vite projects */}
npm install --save-dev rollup-plugin-visualizer
{/* Then add to vite.config.ts and run build */}`}
                      />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-3">
                      Tree Shaking Optimization
                    </h3>
                    <div className="space-y-4">
                      <div className="mb-3 p-3 bg-[--md-sys-color-primary-container] rounded">
                        <p className="text-body-small text-[--md-sys-color-on-primary-container]">
                          <strong>Note:</strong> This code snippet is for
                          demonstration purposes. Copy-pasting directly won't
                          work - you'll need to adapt imports, dependencies, and
                          integrate with your existing project structure.
                        </p>
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`{/* GOOD: Named exports for better tree shaking */}
export const Button = ({ children, variant = 'primary', ...props }) => (
  <button className={\`btn btn-\${variant}\`} {...props}>
    {children}
  </button>
);

export const Card = ({ children, className = '', ...props }) => (
  <div className={\`card \${className}\`} {...props}>
    {children}
  </div>
);

{/* GOOD: Import only what you need */}
import { Button, Card } from '@lm-org/rds';

{/* BAD: Default exports (harder to tree shake) */}
{/* export default { Button, Card, Input, Select }; */}

{/* GOOD: Conditional imports */}
const HeavyComponent = lazy(() => 
  import('./HeavyComponent').then(module => ({
    default: module.HeavyComponent
  }))
);

{/* GOOD: Dynamic imports for utilities */}
const loadUtility = async () => {
  const { formatDate } = await import('./utils/dateUtils');
  return formatDate;
};`}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Image & Asset Optimization */}
          <section id="asset-optimization" className="mb-12">
            <SectionHeader title="Image & Asset Optimization" />
            <Card>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-start gap-3 p-4 bg-[--md-sys-color-primary-container] rounded">
                    <Monitor className="w-5 h-5 text-[--md-sys-color-on-primary-container] mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-[--md-sys-color-on-primary-container] mb-1">
                        Asset Size Targets
                      </h3>
                      <ul className="text-body-small text-[--md-sys-color-on-primary-container] space-y-1">
                        <li>
                          <strong>Images:</strong> &lt; 100KB per image (WebP
                          format)
                        </li>
                        <li>
                          <strong>Total Assets:</strong> &lt; 1MB on initial
                          load
                        </li>
                        <li>
                          <strong>Icons:</strong> Use SVG or icon fonts &lt;
                          50KB
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-3">
                      Modern Image Formats
                    </h3>
                    <div className="space-y-4">
                      <div className="mb-3 p-3 bg-[--md-sys-color-primary-container] rounded">
                        <p className="text-body-small text-[--md-sys-color-on-primary-container]">
                          <strong>Note:</strong> This code snippet is for
                          demonstration purposes. Copy-pasting directly won't
                          work - you'll need to adapt imports, dependencies, and
                          integrate with your existing project structure.
                        </p>
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`{/* Modern image component with format fallbacks */}
interface ResponsiveImageProps {
  src: string;
  webpSrc?: string;
  avifSrc?: string;
  alt: string;
  width: number;
  height: number;
  sizes?: string;
  loading?: 'lazy' | 'eager';
}

export const ResponsiveImage: React.FC<ResponsiveImageProps> = ({
  src,
  webpSrc,
  avifSrc,
  alt,
  width,
  height,
  sizes = '100vw',
  loading = 'lazy'
}) => {
  return (
    <picture>
      {avifSrc && (
        <source srcSet={avifSrc} type="image/avif" sizes={sizes} />
      )}
      {webpSrc && (
        <source srcSet={webpSrc} type="image/webp" sizes={sizes} />
      )}
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding="async"
        className="w-full h-auto"
        style={{ aspectRatio: \`\${width}/\${height}\` }}
      />
    </picture>
  );
};

{/* Usage example */}
<ResponsiveImage
  src="/images/hero.jpg"
  webpSrc="/images/hero.webp"
  avifSrc="/images/hero.avif"
  alt="Hero image"
  width={800}
  height={600}
  sizes="(max-width: 768px) 100vw, 50vw"
/>`}
                      />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-3">
                      Asset Compression Check
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Chip
                          color="secondary"
                          size="small"
                          label="Configuration"
                        />
                        <span className="text-body-small text-[--md-sys-color-on-surface-variant]">
                          Build configuration for asset optimization
                        </span>
                      </div>
                      <div className="mb-3 p-3 bg-[--md-sys-color-primary-container] rounded">
                        <p className="text-body-small text-[--md-sys-color-on-primary-container]">
                          <strong>Note:</strong> This configuration example is
                          for demonstration purposes. Copy-pasting directly
                          won't work - you'll need to adapt paths, package
                          names, and integrate with your existing build setup.
                        </p>
                      </div>
                      <CodeBlock
                        language="javascript"
                        code={`{/* vite.config.ts - Asset optimization configuration */}
import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-ui': ['@lm-org/rds'],
          'vendor-utils': ['lodash']
        }
      }
    },
    target: 'es2020',
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    }
  },
  assetsInclude: ['**/*.woff2', '**/*.woff'],
  plugins: [
    {/* Add image optimization plugin */}
    {
      name: 'image-optimize',
      generateBundle(options, bundle) {
        {/* Custom image optimization logic */}
      }
    }
  ]
});`}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* API Response Time & Caching */}
          <section id="api-caching" className="mb-12">
            <SectionHeader title="API Response Time & Caching" />
            <Card>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-start gap-3 p-4 bg-[--md-sys-color-tertiary-container] rounded">
                    <Settings className="w-5 h-5 text-[--md-sys-color-on-tertiary-container] mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-[--md-sys-color-on-tertiary-container] mb-1">
                        API Performance Targets
                      </h3>
                      <ul className="text-body-small text-[--md-sys-color-on-tertiary-container] space-y-1">
                        <li>
                          <strong>Response Time:</strong> &lt; 200ms for cached
                          data
                        </li>
                        <li>
                          <strong>Fresh Data:</strong> &lt; 800ms API response
                        </li>
                        <li>
                          <strong>Timeout:</strong> 30s maximum request timeout
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-3">
                      React Query Implementation
                    </h3>
                    <div className="space-y-4">
                      <div className="mb-3 p-3 bg-[--md-sys-color-primary-container] rounded">
                        <p className="text-body-small text-[--md-sys-color-on-primary-container]">
                          <strong>Note:</strong> This code snippet is for
                          demonstration purposes. Copy-pasting directly won't
                          work - you'll need to adapt imports, dependencies, and
                          integrate with your existing project structure.
                        </p>
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`{/* Optimized React Query setup */}
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

{/* API client with timeout and retry logic */}
const apiClient = {
  get: async (url: string) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);
    
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
        }
      });
      clearTimeout(timeoutId);
      
      if (!response.ok) throw new Error('Network response was not ok');
      return response.json();
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }
};

{/* Custom hook with optimized caching */}
export const useUserProfile = (userId: string) => {
  return useQuery({
    queryKey: ['user-profile', userId],
    queryFn: () => apiClient.get(\`/api/users/\${userId}\`),
    staleTime: 5 * 60 * 1000, {/* 5 minutes */}
    cacheTime: 30 * 60 * 1000, {/* 30 minutes */}
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    enabled: !!userId,
    {/* Prefetch related data */}
    onSuccess: (data) => {
      {/* Prefetch user settings */}
      queryClient.prefetchQuery({
        queryKey: ['user-settings', userId],
        queryFn: () => apiClient.get(\`/api/users/\${userId}/settings\`)
      });
    }
  });
};

{/* Optimistic updates for better UX */}
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (userData: any) => apiClient.post('/api/users/profile', userData),
    onMutate: async (newData) => {
      {/* Cancel outgoing refetches */}
      await queryClient.cancelQueries(['user-profile']);
      
      {/* Snapshot previous value */}
      const previousData = queryClient.getQueryData(['user-profile']);
      
      {/* Optimistically update */}
      queryClient.setQueryData(['user-profile'], newData);
      
      return { previousData };
    },
    onError: (err, newData, context) => {
      {/* Rollback on error */}
      queryClient.setQueryData(['user-profile'], context?.previousData);
    },
    onSettled: () => {
      {/* Always refetch after error or success */}
      queryClient.invalidateQueries(['user-profile']);
    }
  });
};`}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Rendering Performance */}
          <section id="rendering" className="mb-12">
            <SectionHeader title="Rendering Performance" />
            <Card>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-start gap-3 p-4 bg-[--md-sys-color-error-container] rounded">
                    <Gauge className="w-5 h-5 text-[--md-sys-color-on-error-container] mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-[--md-sys-color-on-error-container] mb-1">
                        Rendering Targets
                      </h3>
                      <ul className="text-body-small text-[--md-sys-color-on-error-container] space-y-1">
                        <li>
                          <strong>Frame Rate:</strong> 60fps (16.67ms per frame)
                        </li>
                        <li>
                          <strong>CLS:</strong> &lt; 0.1 cumulative score
                        </li>
                        <li>
                          <strong>Input Delay:</strong> &lt; 100ms first input
                          delay
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-3">
                      React Performance Optimization
                    </h3>
                    <div className="space-y-4">
                      <div className="mb-3 p-3 bg-[--md-sys-color-primary-container] rounded">
                        <p className="text-body-small text-[--md-sys-color-on-primary-container]">
                          <strong>Note:</strong> This code snippet is for
                          demonstration purposes. Copy-pasting directly won't
                          work - you'll need to adapt imports, dependencies, and
                          integrate with your existing project structure.
                        </p>
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`{/* Virtualized list for large datasets */}
import { FixedSizeList as List } from 'react-window';
import { memo, useMemo } from 'react';

interface ListItemData {
  id: string;
  name: string;
  email: string;
}

{/* Memoized list item to prevent unnecessary re-renders */}
const ListItem = memo(({ index, style, data }: any) => {
  const item = data[index];
  
  return (
    <div style={style} className="flex items-center p-4 border-b border-[--md-sys-color-outline-variant]">
      <div className="flex-1">
        <h3 className="text-body-large font-medium text-[--md-sys-color-on-surface]">{item.name}</h3>
        <p className="text-body-small text-[--md-sys-color-on-surface-variant]">{item.email}</p>
      </div>
    </div>
  );
});

interface VirtualizedListProps {
  items: ListItemData[];
  height: number;
}

export const VirtualizedList: React.FC<VirtualizedListProps> = ({ items, height }) => {
  {/* Memoize item data to prevent unnecessary re-renders */}
  const itemData = useMemo(() => items, [items]);
  
  return (
    <List
      height={height}
      itemCount={items.length}
      itemSize={80}
      itemData={itemData}
      overscanCount={5} {/* Render extra items for smoother scrolling */}
    >
      {ListItem}
    </List>
  );
};

{/* Usage */}
<VirtualizedList items={largeDataset} height={400} />`}
                      />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-3">
                      Layout Shift Prevention
                    </h3>
                    <div className="space-y-4">
                      <div className="mb-3 p-3 bg-[--md-sys-color-primary-container] rounded">
                        <p className="text-body-small text-[--md-sys-color-on-primary-container]">
                          <strong>Note:</strong> This code snippet is for
                          demonstration purposes. Copy-pasting directly won't
                          work - you'll need to adapt imports, dependencies, and
                          integrate with your existing project structure.
                        </p>
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`{/* Skeleton loader to prevent layout shifts */}
interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  className?: string;
  variant?: 'text' | 'rectangular' | 'circular';
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  className = '',
  variant = 'text'
}) => {
  const baseClasses = 'animate-pulse bg-[--md-sys-color-surface-container-high]';
  const variantClasses = {
    text: 'rounded',
    rectangular: 'rounded',
    circular: 'rounded-full'
  };

  return (
    <div
      className={\`\${baseClasses} \${variantClasses[variant]} \${className}\`}
      style={{ width, height }}
      aria-label="Loading content"
    />
  );
};

{/* Content component with skeleton loading */}
export const UserCard = ({ userId }: { userId: string }) => {
  const { data: user, isLoading } = useUserProfile(userId);

  if (isLoading) {
    return (
      <div className="p-6 border border-[--md-sys-color-outline-variant] rounded">
        <div className="flex items-center space-x-4">
          <Skeleton variant="circular" width={48} height={48} />
          <div className="space-y-2 flex-1">
            <Skeleton width="60%" height={16} />
            <Skeleton width="40%" height={14} />
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <Skeleton width="100%" height={12} />
          <Skeleton width="80%" height={12} />
          </div>
        </div>
      );
    }

  return (
    <div className="p-6 border border-[--md-sys-color-outline-variant] rounded">
      {/* Actual content with same dimensions as skeleton */}
      <div className="flex items-center space-x-4">
        <img src={user.avatar} className="w-12 h-12 rounded-full" />
        <div className="flex-1">
          <h3 className="font-medium">{user.name}</h3>
          <p className="text-body-small text-[--md-sys-color-on-surface-variant]">{user.email}</p>
        </div>
      </div>
    </div>
  );
};`}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Performance Monitoring */}
          <section id="monitoring" className="mb-12">
            <SectionHeader title="Performance Monitoring" />
            <Card>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-3">
                      Comprehensive Performance Tracking
                    </h3>
                    <div className="space-y-4">
                      <div className="mb-3 p-3 bg-[--md-sys-color-primary-container] rounded">
                        <p className="text-body-small text-[--md-sys-color-on-primary-container]">
                          <strong>Note:</strong> This code snippet is for
                          demonstration purposes. Copy-pasting directly won't
                          work - you'll need to adapt imports, dependencies, and
                          integrate with your existing project structure.
                        </p>
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`{/* Complete performance monitoring setup */}
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

interface PerformanceMetric {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  timestamp: number;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  
  constructor() {
    this.initializeWebVitals();
    this.initializeCustomMetrics();
  }

  private initializeWebVitals() {
    {/* Track Core Web Vitals */}
    getCLS(this.handleMetric.bind(this));
    getFID(this.handleMetric.bind(this));
    getFCP(this.handleMetric.bind(this));
    getLCP(this.handleMetric.bind(this));
    getTTFB(this.handleMetric.bind(this));
  }

  private handleMetric(metric: any) {
    const performanceMetric: PerformanceMetric = {
      name: metric.name,
      value: metric.value,
      rating: metric.rating,
      timestamp: Date.now()
    };

    this.metrics.push(performanceMetric);
    this.sendToAnalytics(performanceMetric);
    
    {/* Log poor performance */}
    if (metric.rating === 'poor') {
      console.warn(\`Poor \${metric.name} detected:\`, metric.value);
    }
  }

  private sendToAnalytics(metric: PerformanceMetric) {
    {/* Send to your analytics service */}
    if (window.gtag) {
      window.gtag('event', 'web_vitals', {
        event_category: 'Web Vitals',
        event_label: metric.name,
        value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
        custom_map: { metric_rating: metric.rating }
      });
    }

    {/* Send to custom analytics */}
    fetch('/api/analytics/performance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(metric)
    }).catch(err => console.error('Failed to send performance data:', err));
  }

  private initializeCustomMetrics() {
    {/* Monitor bundle size */}
    this.trackBundleSize();
    
    {/* Monitor memory usage */}
    this.trackMemoryUsage();
    
    {/* Monitor API performance */}
    this.trackAPIPerformance();
  }

  private trackBundleSize() {
    const scripts = Array.from(document.querySelectorAll('script[src]'));
    let totalSize = 0;

    scripts.forEach(script => {
      fetch(script.src, { method: 'HEAD' })
        .then(response => {
          const size = parseInt(response.headers.get('content-length') || '0');
          totalSize += size;
        })
        .catch(() => {}); {/* Ignore CORS errors */}
    });

    setTimeout(() => {
      if (totalSize > 0) {
        this.handleMetric({
          name: 'bundle-size',
          value: totalSize,
          rating: totalSize < 250000 ? 'good' : totalSize < 500000 ? 'needs-improvement' : 'poor'
        });
      }
    }, 2000);
  }

  private trackMemoryUsage() {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      setInterval(() => {
        this.handleMetric({
          name: 'heap-used',
          value: memory.usedJSHeapSize,
          rating: memory.usedJSHeapSize < 50000000 ? 'good' : 'needs-improvement'
        });
      }, 30000); {/* Check every 30 seconds */}
    }
  }

  private trackAPIPerformance() {
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const start = performance.now();
      try {
        const response = await originalFetch(...args);
        const duration = performance.now() - start;
        
        this.handleMetric({
          name: 'api-response-time',
          value: duration,
          rating: duration < 200 ? 'good' : duration < 800 ? 'needs-improvement' : 'poor'
        });
        
        return response;
      } catch (error) {
        const duration = performance.now() - start;
        this.handleMetric({
          name: 'api-error',
          value: duration,
          rating: 'poor'
        });
        throw error;
      }
    };
  }

  {/* Get current performance summary */}
  getPerformanceSummary() {
    const summary = this.metrics.reduce((acc, metric) => {
      if (!acc[metric.name]) {
        acc[metric.name] = { good: 0, 'needs-improvement': 0, poor: 0, latest: null };
      }
      acc[metric.name][metric.rating]++;
      acc[metric.name].latest = metric;
      return acc;
    }, {} as any);

    return summary;
  }
}

{/* Initialize monitoring */}
export const performanceMonitor = new PerformanceMonitor();

{/* React hook for performance data */}
export const usePerformanceData = () => {
  const [summary, setSummary] = useState({});

  useEffect(() => {
    const interval = setInterval(() => {
      setSummary(performanceMonitor.getPerformanceSummary());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return summary;
};`}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Best Practices */}
          <section id="best-practices" className="mb-12">
            <SectionHeader title="Best Practices" description="Guidelines for using the performance with proper accessibility and user experience." variant="h2" />
            <BestPractices
              doItems={[
                { text: "Measure FCP < 1.8s and TTI < 3.8s regularly" },
                { text: "Keep initial bundle size under 250KB gzipped" },
                { text: "Implement proper code splitting with React.lazy()" },
                { text: "Use WebP/AVIF formats for images" },
                { text: "Implement React Query with 5-30 minute cache times" },
                { text: "Use virtualization for lists over 100 items" },
                { text: "Implement skeleton loaders to prevent CLS" },
                { text: "Monitor Core Web Vitals with analytics" },
                { text: "Set performance budgets in CI/CD" },
                { text: "Use service workers for asset caching" },
              ]}
              dontItems={[
                { text: "Don't ignore bundle size warnings (>250KB)" },
                { text: "Don't load all components on initial render" },
                { text: "Don't use large images without optimization" },
                { text: "Don't make API calls without proper caching" },
                { text: "Don't render large lists without virtualization" },
                { text: "Don't skip loading states (causes layout shift)" },
                { text: "Don't ignore Core Web Vitals metrics" },
                { text: "Don't block main thread with heavy computations" },
                { text: "Don't use inline styles for dynamic content" },
                { text: "Don't ignore memory leaks in long-running apps" },
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Accessibility",
              path: "/docs/development/accessibility",
            }}
            nextPage={{
              title: "Best Practices",
              path: "/docs/development/best-practices",
            }}
          />
        </div>
        <div className="hidden w-64 shrink-0 3xl:flex-col 3xl:flex" />
      </div>
    </div>
  );
};

export default PerformanceGuidelines;
