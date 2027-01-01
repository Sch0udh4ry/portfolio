const htmlRedirectSlugs = [
  "about",
  "blog-content-google-bing-chatgpt-gemini",
  "blog",
  "contact",
  "ecommerce",
  "faq",
  "privacy",
  "services",
  "support",
  "technical-seo-checklist-small-business",
  "terms",
  "website-redesign-seo-mistakes",
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: "/index.html",
        destination: "/",
        permanent: true,
      },
      ...htmlRedirectSlugs.map((slug) => ({
        source: `/${slug}.html`,
        destination: `/${slug}`,
        permanent: true,
      })),
    ];
  },
};

module.exports = nextConfig;
