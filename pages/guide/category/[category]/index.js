import GuideListingPage from "../../../../components/GuideListing/GuideListingPage";
import { fetchGuideListingData } from "../../../../lib/guideListing";

// /guide/category/mounjaro … — crawlable versions of the category tabs
export async function getStaticPaths() {
  return { paths: [], fallback: "blocking" };
}

export async function getStaticProps({ params }) {
  const props = await fetchGuideListingData();
  const category = props.categories.find(
    (c) => c.slug?.current === params.category,
  );

  if (!category) return { notFound: true, revalidate: 3600 };

  return { props: { ...props, category }, revalidate: 3600 };
}

export default function GuideCategoryPage(props) {
  return <GuideListingPage {...props} />;
}
