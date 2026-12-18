import { devtools } from '@tanstack/devtools-vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [devtools(), svelte()],
})
