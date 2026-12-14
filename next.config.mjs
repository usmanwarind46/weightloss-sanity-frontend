/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  trailingSlash: false,
  images: {
    unoptimized: true,
  },

  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/start-consultation",
          destination:
            "https://weightloss-consultation.vercel.app/start-consultation",
        },
        {
          source: "/start-consultation/:path*",
          destination:
            "https://weightloss-consultation.vercel.app/start-consultation/:path*",
        },
      ],
    };
  },

  async redirects() {
    return [
      // trailingSlash:false strips the slash before redirects run, so sources
      // and destinations must not end in "/"
      {
        source: "/mounjaro",
        destination: "/weight-loss-treatments/mounjaro",
        permanent: true,
      },
      { source: "/home", destination: "/", permanent: true },
      {
        source: "/weight-loss",
        destination: "/weight-loss-treatments",
        permanent: true,
      },
      {
        source: "/consultation",
        destination: "/start-consultation",
        permanent: true,
      },
      {
        // old hard-coded copy of the Sanity post (file removed)
        source:
          "/guide/__why-weight-loss-injection-mounjaro-might-trigger-hair-loss-and-how-to-prevent-it",
        destination:
          "/guide/why-weight-loss-injection-mounjaro-might-trigger-hair-loss-and-how-to-prevent-it",
        permanent: true,
      },
      {
        // mistyped slug linked from a blog post
        source:
          "/guide/what-s-the-best-time-of-day-for-injecting-mounjaro-for-weight-loss",
        destination:
          "/guide/what-is-the-best-time-of-day-for-injecting-mounjaro-for-weight-loss",
        permanent: true,
      },
      {
        source:
          "/guide/retatrutide-pens-starting-dose-insights-from-clinical-trials-uk",
        destination: "/weight-loss-treatments",
        permanent: true,
      },
      {
        source:
          "/guide/wegovy-72mg-everything-you-need-to-know-about-the-new-dose",
        destination:
          "/guide/wegovy-7-2mg-everything-you-need-to-know-about-the-new-dose",
        permanent: true,
      },
      {
        source: "/guide/retatrutide-side-effects-common-rare-long-term-risks",
        destination: "/weight-loss-treatments",
        permanent: true,
      },
      {
        source: "/guide/how-to-take-retatrutide-injections-safely",
        destination: "/weight-loss-treatments",
        permanent: true,
      },
      {
        source: "/guide/retatrutide-with-cjc-1295-and-ipamorelin",
        destination: "/weight-loss-treatments",
        permanent: true,
      },
      {
        source: "/guide/retatrutide-pros-cons-effectiveness-safety",
        destination: "/weight-loss-treatments",
        permanent: true,
      },
      {
        source:
          "/guide/what-is-retatrutide-uses-benefits-side-effects-guide-2026",
        destination: "/weight-loss-treatments",
        permanent: true,
      },
      {
        source:
          "/guide/how-does-weight-loss-for-busy-moms-fit-into-a-busy-lifestyle",
        destination:
          "/guide/how-can-busy-mums-lose-weight-a-practical-uk-guide",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
