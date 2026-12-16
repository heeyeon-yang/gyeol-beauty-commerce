import type { NextConfig } from "next";

// 정적 export: GitHub Pages(서브 경로) / S3 + CloudFront 둘 다 배포 가능
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
};

export default nextConfig;
