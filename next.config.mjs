/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      // Vercel Blob (uploaded assets)
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
      // Existing site assets
      { protocol: "https", hostname: "www.yadezra.org.il" },
      { protocol: "https", hostname: "yadezra.org.il" },
    ],
  },
};

export default nextConfig;
