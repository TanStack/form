import { devtools } from '@tanstack/devtools-vite'
import angular from '@analogjs/vite-plugin-angular'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [devtools(), angular({ tsconfig: 'tsconfig.app.json' })],
  resolve: { tsconfigPaths: true },
})
