import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { visualizer } from 'rollup-plugin-visualizer'

const VENDOR_CHUNK_PACKAGES: Record<string, string[]> = {
  'vendor-react': [
    'react',
    'react-dom',
    'react-router',
    'react-router-dom',
    'scheduler',
  ],
  'vendor-ui': [
    '@radix-ui/react-dialog',
    '@radix-ui/react-dropdown-menu',
    '@radix-ui/react-tabs',
    '@radix-ui/react-select',
    '@radix-ui/react-checkbox',
    '@radix-ui/react-popover',
    '@radix-ui/react-tooltip',
  ],
  'vendor-table': ['@tanstack/react-table', '@tanstack/table-core'],
  'vendor-query': ['@tanstack/react-query', '@tanstack/query-core'],
  'vendor-graphql': ['@apollo/client', 'graphql'],
  'vendor-form': ['react-hook-form', 'zod', '@hookform/resolvers'],
  'vendor-date': ['date-fns'],
}

const VENDOR_CHUNKS: Record<string, string> = Object.fromEntries(
  Object.entries(VENDOR_CHUNK_PACKAGES).flatMap(([chunk, pkgs]) =>
    pkgs.map((p) => [p, chunk])
  )
)

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),
      tailwindcss(),
      // ANALYZE=1 pnpm build -> dist/stats.html (treemap of every chunk)
      process.env.ANALYZE === '1' &&
        visualizer({
          filename: 'dist/stats.html',
          gzipSize: true,
          template: 'treemap',
        }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: Number(env.VITE_PORT) || 7445,
    },
    build: {
      rollupOptions: {
        output: {
          // Function form: only the listed packages themselves are pinned to a chunk.
          // The object form also pulled shared transitive deps (e.g. clsx via recharts)
          // into the vendor chunk, which made the entry preload charts on /login.
          // Recharts is deliberately not listed: it is only imported by lazy pages, so
          // Rollup keeps it (and its d3 deps) out of the entry graph on its own.
          manualChunks(id) {
            if (!id.includes('/node_modules/')) return
            const pkg = id.split('/node_modules/').pop()!.split('/')
            const name = pkg[0].startsWith('@') ? `${pkg[0]}/${pkg[1]}` : pkg[0]
            return VENDOR_CHUNKS[name]
          },
        },
      },
    },
  }
})
