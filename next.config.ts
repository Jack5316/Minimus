import type { NextConfig } from 'next';

// Set build phase environment variable
process.env.NEXT_PHASE = process.env.NEXT_PHASE || (process.argv.includes('build') ? 'phase-production-build' : '');

const nextConfig: NextConfig = {
  /* config options here */
  env: {
    NEXT_PHASE: process.env.NEXT_PHASE || '',
    NEXT_PUBLIC_RECAPTCHA_SITE_KEY: process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || '',
    NEXT_PUBLIC_URL: process.env.NEXT_PUBLIC_URL || 'https://minimis.uksouth.cloudapp.azure.com',
  },
  images: {
    domains: [
      'blog.marvik.ai',
      'artificialpaintings.com',
      'nordicapis.com',
      'steemitimages.com',
      'www.cos.net.au',
      'images3.alphacoders.com',
      'placehold.co',
      'www.perkins.org',
      'minimisblobstorage.blob.core.windows.net',
      //`${process.env.NEXT_PUBLIC_AZURE_STORAGE_ACCOUNT_NAME}.blob.core.windows.net`,
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: `minimisblobstorage.blob.core.windows.net`,
        port: "",
        pathname: "/**",
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '1gb',
    }
  }
};

export default nextConfig;
