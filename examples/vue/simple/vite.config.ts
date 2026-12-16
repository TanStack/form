import { devtools } from '@tanstack/devtools-vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [devtools(), vue()],
})
