"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { sanityImg } from "../../lib/sanityImageUrl";
import { Footer } from "../Footer";
import { Header } from "../Header";
import { IoIosArrowForward } from "react-icons/io";
import { FaTags } from "react-icons/fa6";
import Link from "next/link";

// Shared by /guide, /guide/page/[page], /guide/category/[category] and
// /guide/category/[category]/page/[page]. The tabs and "Load More" look and
// behave exactly as before for users (inline filter / inline load more), but
// they are real <a href> links so Google can crawl every post and category.

export const PAGE_SIZE = 30;
const LOAD_MORE_COUNT = 3;

export function guideHref(categorySlug, page = 1) {
  const base = categorySlug ? `/guide/category/${categorySlug}` : "/guide";
  return page > 1 ? `${base}/page/${page}` : base;
}

export function mapGuides(blogs = []) {
  return blogs.map((blog) => ({
    id: blog._id,
    title: blog.title,
    image: blog.image,
    categories: blog.categories?.map((c) => c.title) || [],
    slug: blog.slug?.current,
  }));
}

const SkeletonCard = ({ i }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3, delay: i * 0.06 }}
    className="flex flex-col"
  >
    <div className="w-full h-[195px] sm:h-[220px] rounded-2xl mb-4 bg-gray-200 overflow-hidden relative">
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.4s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
    </div>
    <div className="h-6 w-24 rounded-full bg-gray-200 mb-3 overflow-hidden relative">
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.4s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
    </div>
    <div className="h-4 w-full rounded bg-gray-200 mb-2 overflow-hidden relative">
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.4s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
    </div>
    <div className="h-4 w-4/5 rounded bg-gray-200 mb-2 overflow-hidden relative">
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.4s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
    </div>
    <div className="h-4 w-2/3 rounded bg-gray-200 overflow-hidden relative">
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.4s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
    </div>
  </motion.div>
);

const CategoryBadge = ({ category }) => (
  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-lg font-medium bg-green-50 text-black">
    {" "}
    <FaTags className="text-[#4DB581] text-lg" />
    {category}{" "}
  </span>
);

const GuideCard = ({ guide, i }) => (
  <motion.article
    layout
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.96 }}
    transition={{ duration: 0.35, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
    className="flex flex-col cursor-pointer group"
  >
    <Link href={`/guide/${guide.slug}`}>
      <div className="relative w-full h-[195px] sm:h-[220px] rounded-2xl overflow-hidden mb-4 bg-gray-100">
        <Image
          src={sanityImg(guide.image, 1000) || "/Images/placeholder.jpg"}
          alt={guide.title}
          fill
          className="object-cover object-center group-hover:scale-[1.05] transition-transform duration-500 ease-out"
        />
        <div className="absolute inset-0 bg-[#4B5FC0] opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-2xl" />
      </div>
      <div className="mb-2">
        {guide.categories.map((cat, idx) => (
          <CategoryBadge key={idx} category={cat} />
        ))}
      </div>
      <h3 className="text-sm md:text-[20px] reg-font text-gray-800 leading-snug group-hover:text-[#4DB581] transition-colors duration-200">
        {guide.title}
      </h3>
      <div className="mt-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <span className="text-sm text-[#4B5FC0] font-medium">Read more</span>
        <IoIosArrowForward className="text-[#4B5FC0]" />
      </div>
    </Link>
  </motion.article>
);

export default function GuideListing({
  siteSettings,
  blogs,
  categories,
  heading = "Guides",
  // category the page opens on (null = All) and the page number it opens on
  initialCategory = null,
  initialPage = 1,
}) {
  const [active, setActive] = useState(initialCategory?.title || "All");
  const [start, setStart] = useState((initialPage - 1) * PAGE_SIZE);
  const [loadingMore, setLoadingMore] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const categoryTabs = ["All", ...categories.map((cat) => cat.title)];
  const slugByTitle = Object.fromEntries(
    categories.map((cat) => [cat.title, cat.slug?.current]),
  );

  const guides = mapGuides(blogs);

  const filtered =
    active === "All"
      ? guides
      : guides.filter((g) => g.categories.includes(active));

  const shownUntil = start + visibleCount;
  const visible = filtered.slice(start, shownUntil);
  const hasMore = shownUntil < filtered.length;
  const newCardsCount = Math.min(LOAD_MORE_COUNT, filtered.length - shownUntil);

  // where "Load More" points for crawlers / no-JS: the next 30-post page
  const nextPage = Math.floor((shownUntil - 1) / PAGE_SIZE) + 2;
  const loadMoreHref = guideHref(
    active === "All" ? null : slugByTitle[active],
    nextPage,
  );

  const handleCategoryChange = (cat) => {
    if (cat === active) return;
    setActive(cat);
    setStart(0);
    setVisibleCount(PAGE_SIZE);
  };

  const handleLoadMore = () => {
    setLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => prev + LOAD_MORE_COUNT);
      setLoadingMore(false);
    }, 800);
  };

  return (
    <>
      <Header data={siteSettings} />
      <section
        className="w-full py-14 md:py-16 px-4 sm:px-6 lg:px-8"
        style={{
          background:
            "linear-gradient(180deg, #eef4ff 0%, #f8faff 40%, #ffffff 100%)",
        }}
      >
        {" "}
        <div className="container">
          {/* Heading */}{" "}
          <div className="text-center mb-10">
            {" "}
            <h1 className="text-3xl sm:text-4xl md:text-5xl med-font text-gray-900 mb-3 leading-tight">
              {heading}{" "}
            </h1>{" "}
          </div>
          {/* Filter tabs — <a> for crawlers, inline filter for users */}
          <div className="mb-12 flex sm:justify-center">
            <div
              className="flex flex-nowrap items-center p-1 gap-0.5 rounded-2xl max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              style={{
                background: "rgba(75, 95, 192, 0.07)",
                border: "1px solid rgba(75, 95, 192, 0.12)",
              }}
            >
              {categoryTabs.map((cat) => (
                <a
                  key={cat}
                  href={guideHref(cat === "All" ? null : slugByTitle[cat])}
                  onClick={(e) => {
                    e.preventDefault();
                    handleCategoryChange(cat);
                    e.currentTarget.scrollIntoView({
                      behavior: "smooth",
                      inline: "center",
                      block: "nearest",
                    });
                  }}
                  className="relative px-2.5 sm:px-5 py-2 rounded-xl text-xs sm:text-sm whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer"
                >
                  {active === cat && (
                    <motion.div
                      layoutId="activePill"
                      className="absolute inset-0 rounded-xl"
                      style={{
                        background:
                          "linear-gradient(135deg, #4B5FC0 0%, #6B7FD4 100%)",
                        boxShadow: "0 4px 16px rgba(75,95,192,0.35)",
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 35,
                      }}
                    />
                  )}
                  <span
                    className={`relative z-10 transition-colors duration-200 font-medium ${
                      active === cat
                        ? "text-white"
                        : "text-gray-500 hover:text-gray-700 footer-font-size"
                    }`}
                  >
                    {cat}
                  </span>
                </a>
              ))}
            </div>
          </div>
          {/* Cards count */}
          <div className="flex items-center justify-end mb-6">
            <div className="h-px flex-1 bg-gray-100 mr-4" />
            <p className="text-xs text-gray-400 reg-font">
              Showing{" "}
              <span className="text-gray-700 font-semibold">
                {Math.min(shownUntil, filtered.length)}
              </span>{" "}
              of{" "}
              <span className="text-gray-700 font-semibold">
                {filtered.length}
              </span>{" "}
              Results
            </p>
          </div>
          {/* Cards Grid */}
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-3 gap-x-5 gap-y-9"
          >
            <AnimatePresence mode="popLayout">
              {/* Visible cards */}
              {visible.map((guide, i) => (
                <GuideCard key={guide.id} guide={guide} i={i} />
              ))}

              {/* Skeletons only for load more */}
              {loadingMore &&
                Array.from({ length: newCardsCount }).map((_, i) => (
                  <SkeletonCard key={`sk-more-${i}`} i={i} />
                ))}
            </AnimatePresence>
          </motion.div>
          {/* Load More — <a> to the next page for crawlers, inline for users */}
          {!loadingMore && hasMore && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-center mt-12"
            >
              <a
                href={loadMoreHref}
                onClick={(e) => {
                  e.preventDefault();
                  handleLoadMore();
                }}
                className="group flex items-center gap-2 px-8 py-3 rounded-2xl text-sm font-medium text-white transition-all duration-200 cursor-pointer"
                style={{
                  background:
                    "linear-gradient(135deg, #4B5FC0 0%, #6B7FD4 100%)",
                  boxShadow: "0 4px 16px rgba(75,95,192,0.3)",
                }}
              >
                <span>Load More</span>
                <IoIosArrowForward className="group-hover:translate-x-1 transition-transform duration-200" />
              </a>
            </motion.div>
          )}
          {/* All loaded message */}
          {!hasMore && filtered.length > PAGE_SIZE && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-sm text-gray-400 mt-12 reg-font"
            >
              You've seen all {filtered.length} Results.
            </motion.p>
          )}
        </div>
      </section>
      <style jsx global>{`
        @keyframes shimmer {
          100% {
            transform: translateX(200%);
          }
        }
      `}</style>
      <Footer data={siteSettings} />
    </>
  );
}
