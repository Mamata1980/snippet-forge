/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enables the standalone output for Docker deployments.
  // The standalone folder contains a minimal server that doesn't require node_modules.
  output: 'standalone',
};

export default nextConfig;
