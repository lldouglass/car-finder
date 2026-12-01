import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/blog/how-long-does-a-subaru-outback-last",
        destination: "/blog/how-long-does-subaru-outback-last",
        permanent: true, // 301
      },
      {
        source: "/blog/subaru-outback-lifespan-review",
        destination: "/blog/how-long-does-subaru-outback-last",
        permanent: true, // 301
      },
      {
        source: "/blog/how-long-does-mazda-cx5-last-reliability",
        destination: "/blog/how-long-does-mazda-cx5-last",
        permanent: true, // 301
      },
      {
        source: "/blog/highest-mileage-cars-still-running",
        destination: "/blog/highest-mileage-cars-still-running-2026",
        permanent: true, // 301: near-duplicate merged into stronger post
      },
      {
        source: "/blog/worst-used-cars-to-buy",
        destination: "/blog/worst-used-cars-to-buy-2026",
        permanent: true, // 301: near-duplicate merged into stronger post
      },
      {
        source: "/blog/when-to-sell-your-car-vs-repair",
        destination: "/blog/when-to-sell-car-vs-repair-decision-guide",
        permanent: true, // 301: near-duplicate merged into stronger post
      },
      {
        source: "/blog/suv-vs-sedan-reliability-comparison",
        destination: "/blog/suv-vs-sedan-which-lasts-longer",
        permanent: true, // 301: near-duplicate merged into stronger post
      },
      {
        source: "/blog/honda-civic-lifespan-how-many-miles",
        destination: "/blog/honda-civic-life-expectancy-by-year",
        permanent: true, // 301: near-duplicate merged into stronger post
      },
      {
        source: "/blog/how-many-miles-will-a-honda-civic-last",
        destination: "/blog/honda-civic-life-expectancy-by-year",
        permanent: true, // 301: near-duplicate merged into stronger post
      },
      {
        source: "/blog/most-reliable-pickup-trucks-2026",
        destination: "/blog/most-reliable-trucks-2026",
        permanent: true, // 301: near-duplicate merged into stronger post
      },
    ];
  },
};

export default nextConfig;
