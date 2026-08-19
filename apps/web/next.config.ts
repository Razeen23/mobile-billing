import type { NextConfig } from 'next';
import withPWAInit from '@ducanh2912/next-pwa';

const withPWA = withPWAInit({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  register: true,
  fallbacks: {
    document: '/offline',
  },
});

const nextConfig: NextConfig = {
  transpilePackages: ['@retail-pos/ui', '@retail-pos/utils', '@retail-pos/types'],
};

export default withPWA(nextConfig);
