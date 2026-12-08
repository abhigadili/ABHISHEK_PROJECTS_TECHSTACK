import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import dts from 'vite-plugin-dts';

export default defineConfig({
    plugins: [
        react(),
        dts({ tsconfigPath: './tsconfig.app.json', outDir: 'lib/types' }),
        // Custom plugin to transform import.meta references in MUI packages
        {
            name: 'transform-import-meta',
            transform(code, id) {
                if (id.includes('node_modules/@mui')) {
                    // Replace import.meta with empty object to prevent config.import-meta requires
                    return code.replace(/import\.meta/g, '({})');
                }
            },
            generateBundle(options, bundle) {
                // Also transform in the final bundle
                for (const fileName in bundle) {
                    const chunk = bundle[fileName];
                    if (chunk.type === 'chunk' && chunk.code) {
                        chunk.code = chunk.code.replace(/require\("\.\/config\.import-meta"\)/g, '({})');
                    }
                }
            },
        },
    ],
    build: {
        outDir: 'lib',
        lib: {
            entry: path.resolve(__dirname, 'src/index.ts'),
            name: 'rds',
            fileName: (format) => `rds.${format}.js`,
        },
        rollupOptions: {
            external: ['react', 'react-dom'],
            output: {
                globals: {
                    react: 'React',
                    'react-dom': 'ReactDOM',
                },
                // Ensure proper handling of import.meta in library builds
                format: 'es',
            },
        },
        assetsInlineLimit: 0,
        // Exclude zip files from being copied as assets
        copyPublicDir: false,
        // Add esbuild options to handle import.meta properly
        esbuild: {
            target: 'es2020',
            format: 'esm',
        },
    },
    assetsInclude: ['**/*.svg', '**/*.png', '**/*.jpg', '**/*.jpeg', '**/*.gif', '**/*.webp'],
    // Define import.meta to prevent build errors
    define: {
        'import.meta.env.MODE': JSON.stringify('production'),
        'import.meta.env.PROD': 'true',
        'import.meta.env.DEV': 'false',
        'import.meta.env.SSR': 'false',
        'import.meta.env': JSON.stringify({}),
        'import.meta.hot': 'undefined',
        'import.meta.url': JSON.stringify(''),
    },
});
