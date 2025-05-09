/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    domains: ['localhost', 'v0.blob.vercel-storage.com'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    unoptimized: true,
  },
  // Updated experimental options for Next.js 15
  experimental: {},
  // Moved from experimental.serverComponentsExternalPackages to root level
  serverExternalPackages: ['pg'],
  webpack: (config, { isServer }) => {
    // Provide fallbacks for node modules used on the client
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        dns: false,
        crypto: false,
        os: false,
        path: false,
        stream: false,
        zlib: false,
        http: false,
        https: false,
        util: false,
        url: false,
        assert: false,
        buffer: false,
        querystring: false,
        events: false,
        child_process: false,
        worker_threads: false,
        process: false,
      };
    }
    
    return config;
  },
  // Use valid headers configuration
  headers: async () => {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, no-cache, must-revalidate, proxy-revalidate',
          },
          {
            key: 'Pragma',
            value: 'no-cache',
          },
          {
            key: 'Expires',
            value: '0',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
