import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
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
