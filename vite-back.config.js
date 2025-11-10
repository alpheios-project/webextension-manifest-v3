import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import { viteStaticCopy } from 'vite-plugin-static-copy'

// https://vite.dev/config/
export default defineConfig({
  define: {
    DEVELOPMENT_MODE_BUILD: false
  },
  plugins: [
    viteStaticCopy({
      targets: [
        {
          src: './src/manifest/*',
          dest: './'
        },
        {
          src: './node_modules/@alpheios-core/components/dist/alpheios-components.css',
          dest: './styles/'
        },
        {
          src: './node_modules/webextension-polyfill/dist/browser-polyfill.js',
          dest: './'
        }
      ]
    })
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  build: {
    emptyOutDir: true,
    target: 'esnext',
    minify: "terser",
    terserOptions: {
      keep_fnames: true,
      keep_classnames: true
    },
    rollupOptions: {
      input: {
        background: './src/background.js'
      },
      output: {
        format: 'es',
        manualChunks: undefined, 
        entryFileNames: '[name].js',
        inlineDynamicImports: true
      }
    }
  }
})
