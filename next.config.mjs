/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['v0.blob.vercel-storage.com'],
    unoptimized: true,
  },
  // Optimize font loading
  optimizeFonts: true,
  // Improve CSS loading
  experimental: {
    optimizeCss: true,
  },
  // Fix for vendor prefixes
  webpack: (config) => {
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
