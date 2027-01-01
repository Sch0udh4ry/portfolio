import StaticHtmlPage from "../components/StaticHtmlPage";
import { loadStaticHtmlProps } from "../lib/loadStaticHtml";

export async function getStaticProps() {
  return loadStaticHtmlProps("technical-seo-checklist-small-business.html");
}

export default StaticHtmlPage;
