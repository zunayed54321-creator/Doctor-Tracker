import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

export default function nextConfig(phase: string): NextConfig {
  return {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
    reactStrictMode: true,
    allowedDevOrigins: ['*.run.app', 'localhost'],
    onDemandEntries: {
      maxInactiveAge: 1000 * 60 * 60,
      pagesBufferLength: 20,
    },
    experimental: {
      optimizePackageImports: ['lucide-react', 'recharts', 'motion'],
      webpackBuildWorker: true,
      parallelServerCompiles: true,
      parallelServerBuildTraces: true,
      cpus: 2,
    },
    eslint: {
      ignoreDuringBuilds: true,
    },
    typescript: {
      ignoreBuildErrors: true,
    },
    // Allow access to remote image placeholder.
    images: {
      remotePatterns: [
        {
          protocol: 'https',
          hostname: 'picsum.photos',
          port: '',
          pathname: '/**', // This allows any path under the hostname
        },
      ],
    },
    output: 'standalone',
    outputFileTracingExcludes: {
      '*': [
        '**/backend/**',
        '**/.next-dev/**',
        '**/.git/**',
        '**/node_modules/firebase-tools/**',
        '**/node_modules/eslint*/**',
        '**/node_modules/typescript/**',
        '**/node_modules/@tailwindcss/**',
        '**/node_modules/tailwindcss/**',
        '**/node_modules/sharp/**',
        '**/node_modules/@img/**',
        '**/node_modules/next/dist/build/webpack/**',
        '**/node_modules/next/dist/build/babel/**',
        '**/node_modules/next/dist/build/analysis/**',
        '**/node_modules/next/dist/build/static-paths/**',
        '**/node_modules/next/dist/build/polyfills/**',
        '**/node_modules/next/dist/build/segment-config/**',
        '**/node_modules/next/dist/compiled/babel/bundle*',
        '**/node_modules/next/dist/compiled/babel-packages/**',
        '**/node_modules/next/dist/compiled/react-refresh/**',
        '**/node_modules/next/dist/compiled/edge-runtime/**',
        '**/node_modules/next/dist/compiled/mini-css-extract-plugin/**',
        '**/node_modules/next/dist/compiled/terser/**',
        '**/node_modules/next/dist/compiled/acorn/**',
        '**/node_modules/next/dist/compiled/@vercel/nft/**',
        '**/node_modules/next/dist/compiled/amphtml-validator/**',
        '**/node_modules/next/dist/compiled/next-server/**/*.dev.js',
        '**/node_modules/next/dist/compiled/next-server/*experimental*',
        '**/node_modules/next/dist/compiled/next-server/*turbo*',
        '**/node_modules/next/dist/export/**',
        '**/node_modules/next/dist/build/webpack-config.js',
        '**/node_modules/next/dist/build/webpack-build/**',
        '**/node_modules/next/dist/build/turbopack-build/**',
        '**/node_modules/next/dist/server/lib/router-utils/setup-dev-bundler.js',
        '**/node_modules/next/dist/server/dev/hot-reloader-webpack.js',
        '**/node_modules/next/dist/server/dev/hot-reloader-turbopack.js',
        '**/node_modules/next/dist/server/dev/on-demand-entry-handler.js',
        '**/node_modules/next/dist/server/dev/turbopack-utils.js',
        '**/node_modules/next/dist/server/dev/static-paths-worker.js',
        '**/node_modules/react/**/*.development.js',
        '**/node_modules/react-dom/**/*.development.js',
        '**/*.d.ts',
        '**/*.map',
      ],
    },
    ...(phase === PHASE_DEVELOPMENT_SERVER
      ? {
          webpack: (config) => {
            config.devtool = false;
            if (config.output) {
              config.output.chunkLoadTimeout = 300000;
            }
            // HMR is disabled in AI Studio via DISABLE_HMR env var.
            // Do not modify—file watching is disabled to prevent flickering during agent edits.
            if (process.env.DISABLE_HMR === 'true') {
              config.watchOptions = {
                ignored: /.*/,
              };
            }
            return config;
          },
        }
      : {}),
  };
}
