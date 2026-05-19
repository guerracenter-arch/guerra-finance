import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/clients", destination: "/clientes", permanent: true },
      { source: "/clients/:path*", destination: "/clientes/:path*", permanent: true },
      { source: "/documents", destination: "/importar", permanent: true },
      { source: "/billing", destination: "/parcelas", permanent: true },
      { source: "/ai", destination: "/relatorios", permanent: true },
      { source: "/settings", destination: "/configuracoes", permanent: true },
    ];
  },
  webpack: (config) => {
    config.resolve.alias.canvas = false;
    return config;
  },
};

export default nextConfig;
