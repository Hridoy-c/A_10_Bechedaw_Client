import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/djjio51ml/**",
      },
    ],
  },
  experimental: {
  turbopackFileSystemCacheForDev: false,
},
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  
};

export default nextConfig;
