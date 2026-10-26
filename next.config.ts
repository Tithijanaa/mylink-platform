import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/history",
        destination: "/posts?tab=published",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
