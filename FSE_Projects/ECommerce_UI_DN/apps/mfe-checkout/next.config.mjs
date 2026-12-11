/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: '/mfe-checkout',
  reactStrictMode: true,
  poweredByHeader: false,
  eslint: { ignoreDuringBuilds: true },
  experimental: { externalDir: true },   // shared libs live in ../../libs
};
export default nextConfig;
