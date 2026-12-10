import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
/**
 * Stage components are keyed per stage ({#key}), so reading `stage` once at setup is
 * intentional; that warning is filtered.
 * @type {import("@sveltejs/vite-plugin-svelte").SvelteConfig}
 */
export default {
  preprocess: vitePreprocess(),
  compilerOptions: { warningFilter: (w) => w.code !== 'state_referenced_locally' },
}
