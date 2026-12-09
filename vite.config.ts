import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'

// BASE_PATH lets the GitHub Pages workflow set "/<repo>/". Hash routing means
// a relative base also works for any static host.
const base = process.env.BASE_PATH ?? './'

export default defineConfig({
  base,
  plugins: [svelte()],
  resolve: {
    alias: { $lib: fileURLToPath(new URL('./src/lib', import.meta.url)) },
  },
  build: {
    // Old-Mac support: downlevel syntax for Safari 14 / older Chrome & Firefox.
    target: ['es2019', 'safari14', 'chrome90', 'firefox90'],
    cssTarget: ['safari14', 'chrome90', 'firefox90'],
    assetsInlineLimit: 2048,
    chunkSizeWarningLimit: 700,
  },
  server: { host: true, port: 5173 },
})
