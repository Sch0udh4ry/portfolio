import StaticHtmlPage, { loadStaticHtmlProps } from "../components/StaticHtmlPage";

export async function getStaticProps() {
  return loadStaticHtmlProps("services.html");
}

export default StaticHtmlPage;
