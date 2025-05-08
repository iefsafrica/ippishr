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
    swcMinify: true,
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
    
    // Disable service worker generation
    config.plugins = config.plugins || [];
    config.plugins = config.plugins.filter(plugin => {
      return plugin.constructor.name !== 'WorkboxPlugin' && 
             plugin.constructor.name !== 'GenerateSW' && 
             plugin.constructor.name !== 'InjectManifest';
    });
    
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
          {
            key: 'Clear-Site-Data',
            value: '"storage"',
          },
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
  // Disable service workers at build time
  swcMinify: true,
  productionBrowserSourceMaps: false,
};

export default nextConfig;
