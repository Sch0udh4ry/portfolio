import StaticHtmlPage, { loadStaticHtmlProps } from "../components/StaticHtmlPage";

export async function getStaticProps() {
  return loadStaticHtmlProps("privacy.html");
}

export default StaticHtmlPage;
