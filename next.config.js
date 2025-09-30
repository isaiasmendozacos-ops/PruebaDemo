/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Ignora errores de ESLint durante build en Vercel
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Ignora errores de TS durante build en Vercel
    ignoreBuildErrors: true,
  },
};

module.exports = nextConfig;
