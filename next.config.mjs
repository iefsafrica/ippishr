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
  // Disable service worker generation
  experimental: {
    disableServiceWorkers: true,
  },
  // Disable PWA features
  pwa: false,
  webpack: (config) => {
    // Provide fallbacks for node modules used on the client
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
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
    return config;
  },
  // Disable service worker generation
  headers: async () => {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Service-Worker-Allowed',
            value: 'false',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
