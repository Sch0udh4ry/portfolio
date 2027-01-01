import StaticHtmlPage from "../components/StaticHtmlPage";
import { loadStaticHtmlProps } from "../lib/loadStaticHtml";

export async function getStaticProps() {
  return loadStaticHtmlProps("ecommerce.html");
}

export default StaticHtmlPage;
