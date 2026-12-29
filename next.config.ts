import type { NextConfig } from 'next';

const developing = process.env.NODE_ENV === 'development';

const config: NextConfig = {
  // Builds plain files into /out, which any web host can serve.
  // Everything that needs a server is in worker/, which runs on Cloudflare.
  ...(!developing && { output: 'export' as const }),
  trailingSlash: true,
  images: { unoptimized: true },
  // While developing, the Worker runs on this computer (npm run dev:api). Online, vercel.json does this.
  ...(developing && { rewrites: async () => ['api', 'i'].map(p => ({ source: `/${p}/:path*`, destination: `http://127.0.0.1:8787/${p}/:path*/` })) }),
  // Lets a phone on the same Wi-Fi open the development site.
  allowedDevOrigins: ['127.0.0.1', '192.168.*.*', '10.*.*.*']
};
export default config;
