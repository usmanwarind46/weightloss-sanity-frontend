import GuideListingPage from "../../../../../components/GuideListing/GuideListingPage";
import {
  fetchGuideListingData,
  pageCount,
  postsInCategory,
} from "../../../../../lib/guideListing";

// /guide/category/mounjaro/page/2 …
export async function getStaticPaths() {
  return { paths: [], fallback: "blocking" };
}

export async function getStaticProps({ params }) {
  const page = Number(params.page);
  const props = await fetchGuideListingData();
  const category = props.categories.find(
    (c) => c.slug?.current === params.category,
  );
  const total = category ? postsInCategory(props.blogs, category).length : 0;

  if (!category || !Number.isInteger(page) || page < 2 || page > pageCount(total)) {
    return { notFound: true, revalidate: 3600 };
  }

  return { props: { ...props, category, page }, revalidate: 3600 };
}

export default function GuideCategoryPagedPage(props) {
  return <GuideListingPage {...props} />;
}
