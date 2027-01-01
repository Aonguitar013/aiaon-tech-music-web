import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Phase 3.4: Enable Native View Transitions API (Next.js 16)
  experimental: {
    viewTransition: true,
  },

  // Force blocking metadata in <head> for Googlebot & all AI crawlers (prevents canonical/title streaming into <body>)
  htmlLimitedBots: /.*/,

  // Allow requests from local network IP (e.g. phone on same Wi-Fi at home or school)
  allowedDevOrigins: ['192.168.1.161', '10.5.7.121', '10.5.7.*', '192.168.1.*'],

  // Bundle private handwritten shortnote PDFs exclusively into the authenticated download API route
  outputFileTracingIncludes: {
    '/api/arenas/shortnote/download': ['./src/private_assets/shortnotes/*.pdf'],
  },

  // KruRank & GorPorPro: serve standalone exam apps
  async rewrites() {
    return [
      { source: '/KruRank', destination: '/krurank/index.html' },
      { source: '/krurank', destination: '/krurank/index.html' },
      { source: '/GorPorPro', destination: '/gorporpro/index.html' },
      { source: '/gorporpro', destination: '/gorporpro/index.html' },
      { source: '/M1Pro', destination: '/m1pro/index.html' },
      { source: '/m1pro', destination: '/m1pro/index.html' },
      { source: '/PolicePro', destination: '/policepro/index.html' },
      { source: '/policepro', destination: '/policepro/index.html' },
      { source: '/M4Pro', destination: '/m4pro/index.html' },
      { source: '/m4pro', destination: '/m4pro/index.html' },
      { source: '/SobTongtin', destination: '/sobtongtin/index.html' },
      { source: '/sobtongtin', destination: '/sobtongtin/index.html' },
      { source: '/OmsinPro', destination: '/omsinpro/index.html' },
      { source: '/omsinpro', destination: '/omsinpro/index.html' },
      { source: '/ICPro', destination: '/icpro/index.html' },
      { source: '/icpro', destination: '/icpro/index.html' },
      { source: '/DirectorPro', destination: '/directorpro/index.html' },
      { source: '/directorpro', destination: '/directorpro/index.html' },
      { source: '/TGATPro', destination: '/tgatpro/index.html' },
      { source: '/tgatpro', destination: '/tgatpro/index.html' },
      { source: '/KuruPro', destination: '/kurupro/index.html' },
      { source: '/kurupro', destination: '/kurupro/index.html' },
    ];
  },

  // Security headers for KruRank (Clickjacking, MIME sniffing & CSP protection)
  async headers() {
    const krurankCsp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob: https://promptpay.io https://www.aiaon.tech https://lh3.googleusercontent.com https://profile.line-scdn.net https://*.supabase.co",
      "connect-src 'self' https://*.supabase.co",
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; ');

    const securityHeaders = [
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      { key: 'Content-Security-Policy', value: krurankCsp },
    ];

    return [
      { source: '/KruRank', headers: securityHeaders },
      { source: '/KruRank/:path*', headers: securityHeaders },
      { source: '/krurank', headers: securityHeaders },
      { source: '/krurank/:path*', headers: securityHeaders },
      { source: '/GorPorPro', headers: securityHeaders },
      { source: '/GorPorPro/:path*', headers: securityHeaders },
      { source: '/gorporpro', headers: securityHeaders },
      { source: '/gorporpro/:path*', headers: securityHeaders },
      { source: '/M1Pro', headers: securityHeaders },
      { source: '/M1Pro/:path*', headers: securityHeaders },
      { source: '/m1pro', headers: securityHeaders },
      { source: '/m1pro/:path*', headers: securityHeaders },
      { source: '/PolicePro', headers: securityHeaders },
      { source: '/PolicePro/:path*', headers: securityHeaders },
      { source: '/policepro', headers: securityHeaders },
      { source: '/policepro/:path*', headers: securityHeaders },
      { source: '/M4Pro', headers: securityHeaders },
      { source: '/M4Pro/:path*', headers: securityHeaders },
      { source: '/m4pro', headers: securityHeaders },
      { source: '/m4pro/:path*', headers: securityHeaders },
      { source: '/SobTongtin', headers: securityHeaders },
      { source: '/SobTongtin/:path*', headers: securityHeaders },
      { source: '/sobtongtin', headers: securityHeaders },
      { source: '/sobtongtin/:path*', headers: securityHeaders },
      { source: '/OmsinPro', headers: securityHeaders },
      { source: '/OmsinPro/:path*', headers: securityHeaders },
      { source: '/omsinpro', headers: securityHeaders },
      { source: '/omsinpro/:path*', headers: securityHeaders },
      { source: '/ICPro', headers: securityHeaders },
      { source: '/ICPro/:path*', headers: securityHeaders },
      { source: '/icpro', headers: securityHeaders },
      { source: '/icpro/:path*', headers: securityHeaders },
      { source: '/DirectorPro', headers: securityHeaders },
      { source: '/DirectorPro/:path*', headers: securityHeaders },
      { source: '/directorpro', headers: securityHeaders },
      { source: '/directorpro/:path*', headers: securityHeaders },
      { source: '/TGATPro', headers: securityHeaders },
      { source: '/TGATPro/:path*', headers: securityHeaders },
      { source: '/tgatpro', headers: securityHeaders },
      { source: '/tgatpro/:path*', headers: securityHeaders },
      { source: '/KuruPro', headers: securityHeaders },
      { source: '/KuruPro/:path*', headers: securityHeaders },
      { source: '/kurupro', headers: securityHeaders },
      { source: '/kurupro/:path*', headers: securityHeaders },
    ];
  },

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'orjizgjkknluzuinyzri.supabase.co',
      },
      {
        // Google OAuth avatar images (Supabase Google login)
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
    ],
  },
};

export default nextConfig;
