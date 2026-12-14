import { sanityClient } from "./sanity";
import {
  SEO_QUERY,
  SITE_SETTINGS_QUERY,
  BLOGS_QUERY,
  CATEGORIES_QUERY,
  PAGE_QUERY,
} from "./sanityQueries";
import { meta_url } from "../config/constants";
import { PAGE_SIZE, guideHref } from "../components/GuideListing/GuideListing";

// Data shared by every /guide listing route.
export async function fetchGuideListingData() {
  const [seoSettings, siteSettings, blogs, categories, data] =
    await Promise.all([
      sanityClient.fetch(SEO_QUERY),
      sanityClient.fetch(SITE_SETTINGS_QUERY),
      sanityClient.fetch(BLOGS_QUERY),
      sanityClient.fetch(CATEGORIES_QUERY),
      sanityClient.fetch(PAGE_QUERY, { slug: "guide" }),
    ]);
  return { seoSettings, siteSettings, blogs, categories, data };
}

export function postsInCategory(blogs, category) {
  if (!category) return blogs;
  return blogs.filter((b) =>
    (b.categories || []).some((c) => c.title === category.title),
  );
}

export function pageCount(total) {
  return Math.max(1, Math.ceil(total / PAGE_SIZE));
}

// Proper breadcrumb (the auto one would add /guide/category and /guide/page,
// which are not real pages).
export function guideBreadcrumbSchema({ category, page }) {
  const items = [
    { name: "Home", item: `${meta_url}/` },
    { name: "Guides", item: `${meta_url}/guide` },
  ];
  if (category) {
    items.push({
      name: `${category.title} Guides`,
      item: `${meta_url}${guideHref(category.slug?.current)}`,
    });
  }
  if (page > 1) {
    items.push({
      name: `Page ${page}`,
      item: `${meta_url}${guideHref(category?.slug?.current, page)}`,
    });
  }
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      ...it,
    })),
  });
}
