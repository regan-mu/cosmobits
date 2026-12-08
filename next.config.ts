import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // There is no services index page; the homepage block lists them (spec 9.0)
  async redirects() {
    return [{ source: '/services', destination: '/#services', permanent: false }];
  },
};

export default nextConfig;
