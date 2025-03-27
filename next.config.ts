import type { NextConfig } from "next";

// Set build phase environment variable
process.env.NEXT_PHASE = process.env.NEXT_PHASE || (process.argv.includes('build') ? 'phase-production-build' : '');

const nextConfig: NextConfig = {
  /* config options here */
  env: {
    NEXT_PHASE: process.env.NEXT_PHASE || '',
  }
};

export default nextConfig;
