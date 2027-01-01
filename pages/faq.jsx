import StaticHtmlPage, { loadStaticHtmlProps } from "../components/StaticHtmlPage";

export async function getStaticProps() {
  return loadStaticHtmlProps("faq.html");
}

export default StaticHtmlPage;
