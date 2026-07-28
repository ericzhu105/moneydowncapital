import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // How It Works merged into The Fund page.
      { source: "/how-it-works", destination: "/fund", permanent: true },
    ];
  },
};

export default nextConfig;
