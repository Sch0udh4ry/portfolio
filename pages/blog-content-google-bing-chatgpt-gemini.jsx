import StaticHtmlPage from "../components/StaticHtmlPage";
import { loadStaticHtmlProps } from "../lib/loadStaticHtml";

export async function getStaticProps() {
  return loadStaticHtmlProps("blog-content-google-bing-chatgpt-gemini.html");
}

export default StaticHtmlPage;
