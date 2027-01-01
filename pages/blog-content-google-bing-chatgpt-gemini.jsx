import StaticHtmlPage, { loadStaticHtmlProps } from "../components/StaticHtmlPage";

export async function getStaticProps() {
  return loadStaticHtmlProps("blog-content-google-bing-chatgpt-gemini.html");
}

export default StaticHtmlPage;
