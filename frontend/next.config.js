/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  basePath: '/usurp',
  trailingSlash: true,
};

module.exports = nextConfig;
