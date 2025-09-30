/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true, // 🚫 Ignora ESLint en builds
  },
  typescript: {
    ignoreBuildErrors: true,  // 🚫 Ignora TS en builds
  },
};

module.exports = nextConfig;
