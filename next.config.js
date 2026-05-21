/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  basePath: process.env.GITHUB_PAGES === 'true' ? process.env.BASE_PATH || '' : '',
  assetPrefix: process.env.GITHUB_PAGES === 'true' ? process.env.BASE_PATH || '' : '',
};

module.exports = nextConfig;
