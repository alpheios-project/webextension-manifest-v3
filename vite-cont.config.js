import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  define: {
    'process.env': {},
    DEVELOPMENT_MODE_BUILD: 1
  },
  plugins: [
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  build: {
    emptyOutDir: false,
    target: 'esnext',
    minify: "terser",
    terserOptions: {
      keep_fnames: true,
      keep_classnames: true
    },
    rollupOptions: {
      input: {
        content: './src/content.js'
      },
      output: {
        format: 'es',
        manualChunks: undefined, 
        entryFileNames: '[name].js',
        inlineDynamicImports: true,
        assetFileNames: (assetInfo) => {
          if (assetInfo.name == 'style.css')
            return `alpheios-webext.css`
          return assetInfo.name;
        }
      }
    }
  }
})
