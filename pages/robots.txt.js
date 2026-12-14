import { sanityClient } from "../lib/sanity";
import { SEO_QUERY } from "../lib/sanityQueries";

export async function getServerSideProps({ res }) {
  const seo = await sanityClient.fetch(SEO_QUERY);

  const siteUrl = seo?.siteUrl || "https://www.onlineweightlossclinic.co.uk";

  const allowAll = seo?.allowAll ?? true;

  // Sanity can store empty entries (e.g. [""]); an empty "Disallow:" line is noise.
  const disallowPaths = (seo?.disallowPaths || [])
    .map((path) => (typeof path === "string" ? path.trim() : ""))
    .filter(Boolean);

  const sitemap = seo?.sitemapUrl || `${siteUrl}/sitemap.xml`;

  let content = "User-agent: *\n";

  // ───── ALLOW / DISALLOW ─────
  if (allowAll) {
    content += "Allow: /\n";
  }

  disallowPaths.forEach((path) => {
    content += `Disallow: ${path}\n`;
  });

  // ───── SITEMAP ─────
  content += `\nSitemap: ${sitemap}`;

  // ───── RESPONSE ─────
  res.setHeader("Content-Type", "text/plain");
  res.write(content);
  res.end();

  return {
    props: {},
  };
}

export default function Robots() {
  return null;
}
