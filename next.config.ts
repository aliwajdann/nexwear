import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: '/category/:path*', destination: '/collections/:path*', permanent: true }];
  },
  async headers() {
    return ['/order/:path*', '/thank-you/:path*'].map(source => ({ source, headers: [
      { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
      { key: 'Referrer-Policy', value: 'no-referrer' },
      { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
    ] }));
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.velanoshop.store',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
};

export default nextConfig;
