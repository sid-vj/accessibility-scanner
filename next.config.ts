import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    if (process.env.NODE_ENV === 'development') {
      return [];
    }
    return [
      {
        source: "/dashboard",
        destination: "/",
        permanent: false,
      },
      {
        source: "/pricing",
        destination: "/",
        permanent: false,
      },
      {
        source: "/profile",
        destination: "/",
        permanent: false,
      },
      {
        source: "/sign-up",
        destination: "/",
        permanent: false,
      },
      // {
      //   source: "/sign-in",
      //   destination: "/",
      //   permanent: false,
      // },
      {
        source: "/waitlist",
        destination: "/",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
