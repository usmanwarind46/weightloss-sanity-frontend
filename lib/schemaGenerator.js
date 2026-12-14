export function generateSchema({ data, globalSeo, canonical, manualSchema }) {
  const schemas = [];

  const siteUrl = globalSeo?.siteUrl || "";
  const pageTitle = data?.seo?.metaTitle || data?.title;
  const description = data?.seo?.metaDescription || "";

  // ─────────────────────────────
  // 🟢 1. ORGANIZATION
  // ─────────────────────────────
  if (siteUrl) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Online Weight Loss Clinic",
      url: siteUrl,
      logo: `${siteUrl}/Images/logo.png`,
    });
  }

  // ─────────────────────────────
  // 🟢 2. WEBPAGE
  // ─────────────────────────────
  schemas.push({
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: pageTitle,
    description: description,
    url: canonical,
  });

  // ─────────────────────────────
  // 🔥 3. BLOG POSTING (IMPORTANT)
  // ─────────────────────────────
  const isBlog = data?._type === "post";

  if (isBlog) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "BlogPosting",

      headline: data?.title,
      description: description,

      image: data?.image ? [data.image] : undefined,

      // A team byline is an organisation, not a person.
      author: data?.author?.name
        ? {
            "@type": /\bteam\b/i.test(data.author.name)
              ? "Organization"
              : "Person",
            name: data.author.name,
            ...(data.author.hasProfilePage && data.author.slug?.current && {
              url: `${siteUrl}/author/${data.author.slug.current}`,
            }),
          }
        : undefined,

      publisher: {
        "@type": "Organization",
        name: "Online Weight Loss Clinic",
        logo: {
          "@type": "ImageObject",
          url: `${siteUrl}/Images/logo.png`,
        },
      },

      datePublished: data?.publishedAt,
      dateModified: data?._updatedAt || data?.publishedAt,

      mainEntityOfPage: canonical,
    });
  }

  // ─────────────────────────────
  // 🟢 4. BREADCRUMB
  // ─────────────────────────────
  const hasManualBreadcrumb =
    manualSchema && manualSchema.includes('"BreadcrumbList"');
  if (canonical && !hasManualBreadcrumb) {
    const url = new URL(canonical);
    const parts = url.pathname.split("/").filter(Boolean);

    const breadcrumbItems = [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteUrl,
      },
    ];

    // Readable names: the post title for the last crumb of a blog post,
    // otherwise the slug in title case ("weight-loss-treatments" → "Weight Loss Treatments").
    const crumbName = (part, index) => {
      if (isBlog && index === parts.length - 1 && data?.title) return data.title;
      return part
        .split("-")
        .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
        .join(" ");
    };

    parts.forEach((part, index) => {
      breadcrumbItems.push({
        "@type": "ListItem",
        position: index + 2,
        name: crumbName(part, index),
        item: `${siteUrl}/${parts.slice(0, index + 1).join("/")}`,
      });
    });

    schemas.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbItems,
    });
  }

  // ─────────────────────────────
  // 🟡 5. FAQ — only H3 questions inside the post's "FAQs" section.
  // Other H3s are normal sub-headings, not questions; marking them up as
  // FAQ is misleading structured data.
  // ─────────────────────────────
  if (data?.content) {
    const faqs = [];
    const blockText = (block) =>
      (block.children || [])
        .map((c) => c.text || "")
        .join("")
        .trim();

    const isFaqHeading = (text) => {
      const t = text.toLowerCase();
      return t.includes("faq") || t.includes("frequently asked");
    };

    let inFaqSection = false;
    let currentQuestion = null;

    data.content.forEach((block) => {
      if (block._type !== "block") return;

      // Editors use either an H2 or an H3 for the "FAQs" heading. The section
      // runs until the next (non-FAQ) H2, e.g. "References".
      if (block.style === "h2") {
        inFaqSection = isFaqHeading(blockText(block));
        currentQuestion = null;
        return;
      }

      if (block.style === "h3" && isFaqHeading(blockText(block))) {
        inFaqSection = true;
        currentQuestion = null;
        return;
      }

      if (!inFaqSection) return;

      // Some posts put "References" as an H3 after the FAQs — end of section
      if (
        (block.style === "h3" || block.style === "h4") &&
        /^(references|sources)\b/i.test(blockText(block))
      ) {
        inFaqSection = false;
        currentQuestion = null;
        return;
      }

      // questions are H3 (a few posts use H4)
      if (block.style === "h3" || block.style === "h4") {
        currentQuestion = blockText(block);
      } else if (currentQuestion) {
        const answer = blockText(block);
        if (!answer) return;
        faqs.push({
          "@type": "Question",
          name: currentQuestion,
          acceptedAnswer: {
            "@type": "Answer",
            text: answer,
          },
        });
        currentQuestion = null;
      }
    });

    if (faqs.length) {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs,
      });
    }
  }

  return schemas;
}
