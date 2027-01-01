import StaticHtmlPage from "../components/StaticHtmlPage";
import { loadStaticHtmlProps } from "../lib/loadStaticHtml";

export async function getStaticProps() {
  return loadStaticHtmlProps("terms.html");
}

export default StaticHtmlPage;
