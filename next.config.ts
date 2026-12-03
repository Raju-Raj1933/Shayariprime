import type { NextConfig } from "next";

const nextConfig = {
  serverExternalPackages: ["mongoose", "mongodb", "bcryptjs"],
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
    },
    // Tree-shake icon/toast libraries: only bundle what's actually imported
    optimizePackageImports: ["lucide-react", "react-hot-toast"],
  },
  // Strip console.log in production builds to reduce JS payload
  compiler: {
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error", "warn"] } : false,
  },
  images: {
    // Prefer AVIF (20-30% smaller than WebP) with WebP fallback
    formats: ["image/avif", "image/webp"] as const,
    // Cache optimized images for 1 day (default is 60s = too aggressive re-processing)
    minimumCacheTTL: 86400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
} satisfies NextConfig;

export default nextConfig;
