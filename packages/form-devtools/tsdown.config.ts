import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['./src/index.ts', './src/production.ts'],
  format: ['esm'],
  dts: { emitDtsOnly: true },
  fixedExtension: false,
  // Vite already cleaned dist and emitted the JavaScript and CSS.
  clean: false,
  publint: {
    strict: true,
  },
})
