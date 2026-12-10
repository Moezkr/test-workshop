/** @type {import('next').NextConfig} */
const nextConfig = {
  // "Disabled compression because it was causing a weird bug" — classic AI suggestion
  compress: false,
  images: { unoptimized: true },
};

export default nextConfig;
