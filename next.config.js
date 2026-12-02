/** @type {import('next').NextConfig} */
const nextConfig = {
  // Old URLs from the previous site keep working.
  async redirects() {
    return [
      { source: "/export-import", destination: "/exports", permanent: true },
      { source: "/products", destination: "/exports", permanent: true },
      { source: "/services", destination: "/", permanent: true },
      { source: "/about", destination: "/", permanent: true },
      { source: "/gallery", destination: "/interiors", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: true },
      { source: "/contactus", destination: "/#contact", permanent: true },
    ];
  },
};

module.exports = nextConfig;
