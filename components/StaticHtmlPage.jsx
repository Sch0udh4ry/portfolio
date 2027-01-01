import { useEffect } from "react";
import Head from "next/head";
import Script from "next/script";

export default function StaticHtmlPage({
  bodyMarkup,
  bodyClassName,
  canonical,
  description,
  htmlClassName,
  keywords,
  ldJsonBlocks,
  ogTags,
  title,
  twitterTags,
}) {
  useEffect(() => {
    const previousHtmlClass = document.documentElement.className;
    const previousBodyClass = document.body.className;

    document.documentElement.className = htmlClassName || "";
    document.body.className = bodyClassName || "";

    return () => {
      document.documentElement.className = previousHtmlClass;
      document.body.className = previousBodyClass;
    };
  }, [bodyClassName, htmlClassName]);

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="author" content="Sunil Choudhary" />
        <meta name="robots" content="index, follow" />
        <link rel="icon" type="image/png" href="/assets/Logo.png" />
        <link rel="shortcut icon" type="image/png" href="/assets/Logo.png" />
        <link rel="apple-touch-icon" href="/assets/Logo.png" />
        {description ? <meta name="description" content={description} /> : null}
        {keywords ? <meta name="keywords" content={keywords} /> : null}
        {canonical ? <link rel="canonical" href={canonical} /> : null}
        {(ogTags || []).map((tag) => (
          <meta key={tag.property} property={tag.property} content={tag.content} />
        ))}
        {(twitterTags || []).map((tag) => (
          <meta key={tag.name} name={tag.name} content={tag.content} />
        ))}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&display=swap"
        />
        <link rel="stylesheet" href="/style.css" />
        {ldJsonBlocks.map((json, index) => (
          <script
            key={`ld-json-${index}`}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: json }}
          />
        ))}
      </Head>
      <div dangerouslySetInnerHTML={{ __html: bodyMarkup }} />
      <Script src="/main.js" strategy="afterInteractive" />
    </>
  );
}
