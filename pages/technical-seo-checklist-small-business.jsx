import StaticHtmlPage, { loadStaticHtmlProps } from "../components/StaticHtmlPage";

export async function getStaticProps() {
  return loadStaticHtmlProps("technical-seo-checklist-small-business.html");
}

export default StaticHtmlPage;
