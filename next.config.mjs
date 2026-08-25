/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  output: 'export',
  images: {
    unoptimized: true,
  },
  basePath: '/links',
  experimental: {
    serverComponentsExternalPackages: ['sql.js'],
  },
};

export default nextConfig;
