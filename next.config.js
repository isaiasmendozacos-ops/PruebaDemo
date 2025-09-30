/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // 🚀 Ignora errores de lint al hacer build (solo en producción)
    ignoreDuringBuilds: true,
  },
  typescript: {
    // 🚀 Ignora errores de TypeScript al hacer build (solo en producción)
    ignoreBuildErrors: true,
  },
};

module.exports = nextConfig;
