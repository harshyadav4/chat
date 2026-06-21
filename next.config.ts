import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the dev overlay so it doesn't sit on top of the chat composer's
  // attach/camera buttons on small screens.
  devIndicators: false,
};

export default nextConfig;
