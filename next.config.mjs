const isProd = process.env.NODE_ENV === 'production';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  output: 'export',
  basePath: isProd ? '/links' : '',
  assetPrefix: isProd ? '/links/' : '',
  images: {
    unoptimized: true,
  },
  experimental: {
    serverComponentsExternalPackages: ['sql.js'],
  },
};

export default nextConfig;
