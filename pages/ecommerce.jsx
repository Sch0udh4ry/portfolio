import StaticHtmlPage, { loadStaticHtmlProps } from "../components/StaticHtmlPage";

export async function getStaticProps() {
  return loadStaticHtmlProps("ecommerce.html");
}

export default StaticHtmlPage;
