/** @type {import('tailwindcss').Config} */
import merge from 'deepmerge';
import libraryConfig from '@lm-org/rds/tailwind-config';

const appConfig = {
  important: true,
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    './node_modules/@lm-org/rds/lib/**/*.{js,ts,jsx,tsx}', // required for RDS classes
    './apps/host/src/index.html',
    './apps/host/src/**/*.{js,ts,jsx,tsx}',
    './apps/feedx/src/index.html',
    './apps/feedx/src/**/*.{js,ts,jsx,tsx}',
    './apps/earn/src/index.html',
    './apps/earn/src/**/*.{js,ts,jsx,tsx}',
    './apps/mcp/src/index.html',
    './apps/mcp/src/**/*.{js,ts,jsx,tsx}'
  ],
  plugins: [],
};

// Merge RDS config with host config
export default merge(libraryConfig, appConfig);