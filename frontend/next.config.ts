import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  
  // 1. Configuración para permitir imágenes de Supabase
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'itteluzralxibqhgbhou.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },

  // 2. Configuración de Turbopack y Tailwind que ya tenías
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;