import { devtools } from '@tanstack/devtools-vite'
import { defineConfig } from 'vite'
import preact from '@preact/preset-vite'

export default defineConfig({
  plugins: [devtools(), preact()],
})
