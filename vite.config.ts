import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { visualizer } from 'rollup-plugin-visualizer'
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { sentryVitePlugin } from '@sentry/vite-plugin'

// Commit the build was made from: hosting env vars first (no .git there on some
// hosts), then the local checkout. Used as the Sentry release and app version.
function gitCommit(): string {
  const fromEnv =
    process.env.VITE_GIT_COMMIT ??
    process.env.VERCEL_GIT_COMMIT_SHA ??
    process.env.RENDER_GIT_COMMIT ??
    process.env.GITHUB_SHA
  if (fromEnv) return fromEnv.slice(0, 7)
  try {
    return execSync('git rev-parse --short HEAD', { stdio: 'pipe' })
      .toString()
      .trim()
  } catch {
    return 'unknown'
  }
}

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
  const version: string = JSON.parse(
    readFileSync('./package.json', 'utf8')
  ).version
  const commit = gitCommit()
  // Must match the release the SDK reports (see shared/monitoring).
  const release = `eu-tms-dashboard@${version}+${commit}`
  // Upload source maps to Sentry only when the build has credentials for it
  // (set in the hosting env, never committed). Otherwise no maps are built.
  const uploadSourceMaps = Boolean(
    env.SENTRY_AUTH_TOKEN && env.SENTRY_ORG && env.SENTRY_PROJECT
  )

  return {
    define: {
      'import.meta.env.VITE_APP_VERSION': JSON.stringify(version),
      'import.meta.env.VITE_GIT_COMMIT': JSON.stringify(commit),
      'import.meta.env.VITE_SENTRY_RELEASE': JSON.stringify(release),
    },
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
      // Must stay last. Maps are 'hidden' (no sourceMappingURL in the bundle)
      // and deleted after upload, so they are never served publicly.
      uploadSourceMaps &&
        sentryVitePlugin({
          org: env.SENTRY_ORG,
          project: env.SENTRY_PROJECT,
          authToken: env.SENTRY_AUTH_TOKEN,
          release: { name: release },
          sourcemaps: { filesToDeleteAfterUpload: ['./dist/**/*.map'] },
          telemetry: false,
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
      sourcemap: uploadSourceMaps ? 'hidden' : false,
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
