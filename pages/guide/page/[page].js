import GuideListingPage from "../../../components/GuideListing/GuideListingPage";
import { fetchGuideListingData, pageCount } from "../../../lib/guideListing";

// /guide/page/2, /guide/page/3 … — crawlable pages behind "Load More"
export async function getStaticPaths() {
  return { paths: [], fallback: "blocking" };
}

export async function getStaticProps({ params }) {
  const page = Number(params.page);
  const props = await fetchGuideListingData();

  // page 1 lives at /guide; anything else outside the range is a 404
  if (!Number.isInteger(page) || page < 2 || page > pageCount(props.blogs.length)) {
    return { notFound: true, revalidate: 3600 };
  }

  return { props: { ...props, page }, revalidate: 3600 };
}

export default function GuidePage(props) {
  return <GuideListingPage {...props} />;
}
