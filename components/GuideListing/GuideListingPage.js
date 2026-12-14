import MetaLayout from "../../Meta/MetaLayout";
import { meta_url } from "../../config/constants";
import { generateSchema } from "../../lib/schemaGenerator";
import { guideBreadcrumbSchema } from "../../lib/guideListing";
import GuideListing, { guideHref } from "./GuideListing";

// Page wrapper (SEO tags + listing) for every /guide listing route.
export default function GuideListingPage({
  seoSettings,
  siteSettings,
  blogs,
  categories,
  data,
  category = null,
  page = 1,
}) {
  const path = guideHref(category?.slug?.current, page);
  const canonical = `${meta_url}${path}`;
  const isMainGuide = !category && page === 1;

  let seo = data?.seo;
  if (!isMainGuide) {
    const pageSuffix = page > 1 ? ` – Page ${page}` : "";
    const baseTitle = category
      ? `${category.title} Guides UK`
      : "Weight Loss Guides & Advice";
    const baseDescription = category
      ? `Read our UK guides on ${category.title}: how treatment works, side effects, diet and lifestyle tips from Online Weight Loss Clinic.`
      : data?.seo?.metaDescription;
    seo = {
      metaTitle: `${baseTitle}${pageSuffix} | Online Weight Loss Clinic`,
      metaDescription: page > 1 ? `${baseDescription} Page ${page}.` : baseDescription,
      schema: guideBreadcrumbSchema({ category, page }),
    };
  }

  const autoSchemas = generateSchema({
    data: { seo },
    globalSeo: seoSettings,
    canonical,
    manualSchema: seo?.schema,
  });

  return (
    <>
      <MetaLayout
        seo={seo}
        globalSeo={seoSettings}
        canonical={canonical}
        autoSchemas={autoSchemas}
      />
      <GuideListing
        siteSettings={siteSettings}
        blogs={blogs}
        categories={categories}
        heading={category ? `${category.title} Guides` : "Guides"}
        initialCategory={category}
        initialPage={page}
      />
    </>
  );
}
