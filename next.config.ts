import type { NextConfig } from "next";

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true, // 🚀 ignora errores de lint en el build
  },
  typescript: {
    ignoreBuildErrors: true, // 🚀 ignora errores de TS en el build
  },
};

module.exports = nextConfig;


export default nextConfig;
