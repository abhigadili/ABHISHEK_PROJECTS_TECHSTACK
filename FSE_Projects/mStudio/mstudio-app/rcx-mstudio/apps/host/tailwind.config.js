/** @type {import('tailwindcss').Config} */
import merge from 'deepmerge';
import libraryConfig from '@lm-org/rds/tailwind-config';

const appConfig = {
  // Include content from all micro frontends since Tailwind is loaded in host only
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    '../feedx/src/**/*.{js,ts,jsx,tsx}',
    '../earn/src/**/*.{js,ts,jsx,tsx}',
    '../mcp/src/**/*.{js,ts,jsx,tsx}',
  ],
  plugins: [],
};

export default merge(libraryConfig, appConfig);
