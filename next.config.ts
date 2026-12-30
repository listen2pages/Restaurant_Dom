import type { NextConfig } from 'next';

const SECURITY_HEADERS = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
];

const nextConfig: NextConfig = {
  // Keep verification builds separate when a local dev server is running.
  distDir: process.env.NEXT_BUILD_DIR || '.next',
  reactStrictMode: true,
  poweredByHeader: false,
  eslint: {
    ignoreDuringBuilds: false,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
    ],
  },
  output: 'standalone',
  outputFileTracingIncludes: { '/*': ['./data/**/*'] },
  transpilePackages: ['motion'],
  webpack: (config, { dev }) => {
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    // Do not modify—file watching is disabled to prevent flickering during agent edits.
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = {
        ignored: /.*/,
      };
    }
    return config;
  },

  async headers() {
    const immutableCache = [
      { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
    ];
    return [
      {
        source: '/:path*',
        headers: SECURITY_HEADERS,
      },
      {
        source: '/guides/:path*',
        headers: immutableCache,
      },
      {
        source: '/videos/:path*',
        headers: immutableCache,
      },
      {
        source: '/pages/:path*',
        headers: immutableCache,
      },
    ];
  },

  async redirects() {
    const routes = [
      {
        source: '/restauranthome',
        destination: '/demo/panel',
        permanent: true,
      },
      {
        source: '/menu',
        destination: '/demo/kitchen',
        permanent: true,
      },
      {
        source: '/staff',
        destination: '/demo/staff',
        permanent: true,
      },
      {
        source: '/magazyn',
        destination: '/demo/inventory',
        permanent: true,
      },
      {
        source: '/inventory',
        destination: '/demo/inventory',
        permanent: true,
      },
      {
        source: '/home/zapasy',
        destination: '/home/inventory',
        permanent: true,
      },
      {
        source: '/cennik',
        destination: '/pricing',
        permanent: true,
      },
      {
        source: '/polityka-prywatnosci',
        destination: '/privacy-policy',
        permanent: true,
      },
      {
        source: '/regulamin',
        destination: '/terms',
        permanent: true,
      },
      {
        source: '/demo/panel_demo',
        destination: '/demo/panel',
        permanent: true,
      },
      {
        source: '/demo/kuchnia_demo',
        destination: '/demo/kitchen',
        permanent: true,
      },
      {
        source: '/demo/personel_demo',
        destination: '/demo/staff',
        permanent: true,
      },
      {
        source: '/demo/magazyn_demo',
        destination: '/demo/inventory',
        permanent: true,
      },
      {
        source: '/home/kuchnia',
        destination: '/home/kitchen',
        permanent: true,
      },
      {
        source: '/home/magazyn',
        destination: '/home/inventory',
        permanent: true,
      },
      {
        source: '/home/personel',
        destination: '/home/staff',
        permanent: true,
      },
    ];
    return routes.flatMap(route => [
      route,
      ...(['pl', 'ru'] as const).map(locale => ({
        ...route,
        source: '/' + locale + route.source,
        destination: '/' + locale + route.destination,
      })),
    ]);
  },
};

export default nextConfig;
