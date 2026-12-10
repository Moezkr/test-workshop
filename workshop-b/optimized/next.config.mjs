/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true, // gzip HTML/JS/CSS (Next's default; the broken version turned it off)
  output: "standalone", // minimal self-contained server → tiny Docker image
  images: {
    formats: ["image/avif", "image/webp"], // next/image serves modern formats automatically
  },
};

export default nextConfig;
