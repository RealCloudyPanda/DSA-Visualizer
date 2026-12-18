import type { NextConfig } from 'next'

const config: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [{ source: '/DSA-Visualizer', destination: '/visualizer', permanent: false }, { source: '/DSA-Visualizer/:path*', destination: '/visualizer', permanent: false }]
  },
  async headers() {
    return [
      { source: '/:all*(webp|png|mp3)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/:path*', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'X-Frame-Options', value: 'DENY' }] },
    ]
  },
}

export default config
