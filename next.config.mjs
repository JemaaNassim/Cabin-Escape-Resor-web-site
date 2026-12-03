/** @type {import('next').NextConfig} */
const supabaseHostname = new URL(
  process.env.NEXT_PUBLIC_SUPABASE_URL
).hostname;

const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: supabaseHostname,
        port: "",
        pathname: "/storage/v1/object/public/cabin-images/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        port: "",
        pathname: "/**",
      },
    ],
  },

  env: {
    GOOGLE_API_KEY: process.env.GOOGLE_API_KEY, // 👈 Pour l'API Gemini
  },
  // output: "export",
};

export default nextConfig;
