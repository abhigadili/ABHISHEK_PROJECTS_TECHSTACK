/** @type {import('tailwindcss').Config} */
// import tailwindConfigFromRds from '@lm-org/rds/dist/tailwind.config.js';
// export default tailwindConfigFromRds;

import merge from 'deepmerge';
import libraryConfig from '@lm-org/rds/tailwind-config';

const appConfig = {
    content: [
      './index.html',
      './src/**/*.{js,ts,jsx,tsx}',
    ],
    // Disable preflight to prevent style conflicts in micro frontends
    // Preflight is handled by the host app
    corePlugins: {
      preflight: false,
    },
    plugins: [],
  };
   
  export default merge(libraryConfig, appConfig);