import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'replicate.delivery', pathname: '/**' },
      { protocol: 'https', hostname: '**.replicate.delivery', pathname: '/**' },
      { protocol: 'https', hostname: 'static.replicateassets.com', pathname: '/**' },
    ],
  },
};

export default nextConfig;
