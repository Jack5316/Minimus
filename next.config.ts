import type { NextConfig } from "next";

// Set build phase environment variable
process.env.NEXT_PHASE = process.env.NEXT_PHASE || (process.argv.includes('build') ? 'phase-production-build' : '');

const nextConfig: NextConfig = {
  /* config options here */
  env: {
    NEXT_PHASE: process.env.NEXT_PHASE || '',
  },
  images: {
    domains: ["blog.marvik.ai", "artificialpaintings.com", "nordicapis.com", "steemitimages.com",
              "www.cos.net.au", "images3.alphacoders.com", "placehold.co", "www.perkins.org",
              "minimisblobstorage.blob.core.windows.net" // Add Azure blob storage domain
    ],
  },
  experimental: {
    serverActions: {
      // Increase the body size limit for server actions to 50MB
      bodySizeLimit: '50mb',
    },
  }
};

export default nextConfig;
