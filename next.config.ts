import type { NextConfig } from 'next';

const config: NextConfig = {
  // Builds plain files into /out, which any web host can serve.
  // Remove this line if the site later needs a server, for example to store RSVPs.
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  // Lets a phone on the same Wi-Fi open the development site.
  allowedDevOrigins: ['127.0.0.1', '192.168.*.*', '10.*.*.*']
};
export default config;
