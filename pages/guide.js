import GuideListingPage from "../components/GuideListing/GuideListingPage";
import { fetchGuideListingData } from "../lib/guideListing";

export async function getStaticProps() {
  const props = await fetchGuideListingData();

  return {
    props,
    // revalidate: 1,
  };
}

export default function GuidesSection(props) {
  return <GuideListingPage {...props} />;
}
