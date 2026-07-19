/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Allow phone/tablet on same WiFi to access dev server
  allowedDevOrigins: [
    '10.18.13.178',
    '192.168.*',
    '10.*',
  ],
};

module.exports = nextConfig;
