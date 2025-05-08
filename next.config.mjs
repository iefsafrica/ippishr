/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['v0.blob.vercel-storage.com'],
    unoptimized: true,
  },
  // Optimize font loading
  optimizeFonts: true,
  // Remove experimental CSS optimization that requires critters
  experimental: {
    // optimizeCss: true, // Removed this line as it requires critters package
  },
  // Fix for vendor prefixes
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Don't resolve 'fs', 'net', 'dns' module on the client to prevent errors
      config.resolve.fallback = {
        fs: false,
        net: false,
        dns: false,
        tls: false,
        child_process: false,
      };
    }
    return config;
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
