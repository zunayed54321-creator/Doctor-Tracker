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
      serverMinification: false,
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
        '**/*.d.ts',
        '**/*.map',
      ],
    },
    ...(phase === PHASE_DEVELOPMENT_SERVER
      ? {
          webpack: (config) => {
            if (config.output) {
              config.output.chunkLoadTimeout = 180000;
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
