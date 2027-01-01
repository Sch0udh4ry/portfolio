import StaticHtmlPage, { loadStaticHtmlProps } from "../components/StaticHtmlPage";

export async function getStaticProps() {
  return loadStaticHtmlProps("contact.html");
}

export default StaticHtmlPage;
