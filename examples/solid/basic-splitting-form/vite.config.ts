import { devtools } from '@tanstack/devtools-vite'
import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'

export default defineConfig({
  plugins: [devtools(), solid()],
})
