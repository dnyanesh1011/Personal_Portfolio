import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  async redirects() {
    return [
      { source: "/blogs/:path+", destination: "/", permanent: false },
      { source: "/sponsors", destination: "/", permanent: false },
    ]
  },
}
export default config
