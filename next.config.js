/** @type {import('next').NextConfig} */
const withNextIntl = require('next-intl/plugin')('./src/lib/i18n.ts');

const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['next-auth'],
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};

module.exports = withNextIntl(nextConfig);
