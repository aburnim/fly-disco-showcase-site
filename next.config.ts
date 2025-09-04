import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    turbo: {
      rules: {
        '*.svg': {
          loaders: ['@svgr/webpack'],
          as: '*.js',
        },
      },
    },
  },
  
  // Disable image optimization for demo data access
  images: {
    unoptimized: true,
  },
  
  // Configure for static hosting deployment
  // Uncomment the following lines when ready for production deployment:
  // output: 'export',
  // trailingSlash: true,
  // distDir: 'out',
};

export default nextConfig;
