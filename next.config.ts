import type { NextConfig } from "next";

/** Old floor-spring / hydraulic-patch slugs renamed in PR #3 (e8f5a97). */
const RENAMED_FLOOR_SPRING_SLUGS: [string, string][] = [
  ["ar-75-floor-spring-ar-75-spring-only", "ar-75-ar-75-floor-spring-90-kg"],
  ["ar-75-cp-floor-spring-combo-pack-ar-75", "ar-75-cp-ar-75-floor-spring-combo-pack-80-kg"],
  ["ar-8000-floor-spring-ar-8000-spring-only", "ar-8000-ar-8000-floor-spring-120-kg"],
  ["ar-8000-cp-floor-spring-combo-pack-ar-8000", "ar-8000-cp-ar-8000-floor-spring-combo-pack-120-kg"],
  ["ar-9000-floor-spring-ar-9000-spring-only", "ar-9000-ar-9000-floor-spring-150-kg"],
  ["ar-9000-cp-floor-spring-combo-pack-ar-9000", "ar-9000-cp-ar-9000-floor-spring-combo-pack-150-kg"],
  ["arhp-1000-ss-304-hydraulic-patch-machine-only", "arhp-1000-arhp-1000-ss-304-hydraulic-patch-120-kg"],
  ["arhp-1000-cp-ss-304-hydraulic-patch-combo-pack", "arhp-1000-cp-arhp-1000-hydraulic-patch-combo-pack-120-kg"],
];

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return RENAMED_FLOOR_SPRING_SLUGS.flatMap(([from, to]) => [
      { source: `/products/${from}`, destination: `/products/${to}`, permanent: true },
      { source: `/tds/${from}.pdf`, destination: `/tds/${to}.pdf`, permanent: true },
    ]);
  },
};

export default nextConfig;
