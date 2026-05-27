/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: "/aluno/profile",
        destination: "/profile",
        permanent: false,
      },
      {
        source: "/personal/profile",
        destination: "/profile",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
