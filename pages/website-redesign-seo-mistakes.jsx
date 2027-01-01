import StaticHtmlPage, { loadStaticHtmlProps } from "../components/StaticHtmlPage";

export async function getStaticProps() {
  return loadStaticHtmlProps("website-redesign-seo-mistakes.html");
}

export default StaticHtmlPage;
