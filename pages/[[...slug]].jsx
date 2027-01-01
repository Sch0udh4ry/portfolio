import fs from "node:fs";
import path from "node:path";
import { useEffect } from "react";
import Head from "next/head";
import Script from "next/script";

const ROOT_DIR = process.cwd();
const PAGE_EXCLUDES = new Set(["nav.html", "footer.html"]);

function extractMatch(pattern, source, fallback = "") {
  const match = source.match(pattern);
  return match ? match[1].trim() : fallback;
}

function extractAll(pattern, source) {
  return Array.from(source.matchAll(pattern)).map((match) => match[1].trim()).filter(Boolean);
}

function resolveSourceFile(slugParts) {
  if (!slugParts?.length) return "index.html";

  const slug = slugParts.join("/");
  if (slug.endsWith(".html")) return slug;
  return `${slug}.html`;
}

export async function getStaticPaths() {
  const entries = fs.readdirSync(ROOT_DIR, { withFileTypes: true });
  const htmlFiles = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".html") && !PAGE_EXCLUDES.has(entry.name))
    .map((entry) => entry.name);

  const paths = htmlFiles.flatMap((fileName) => {
    if (fileName === "index.html") {
      return [{ params: { slug: [] } }];
    }

    const extensionlessFileName = fileName.replace(/\.html$/i, "");

    return [
      { params: { slug: [extensionlessFileName] } },
      { params: { slug: [fileName] } },
    ];
  });

  return {
    paths,
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const slugParts = params?.slug || [];
  const sourceFile = resolveSourceFile(slugParts);
  const filePath = path.join(ROOT_DIR, sourceFile);

  if (!fs.existsSync(filePath) || PAGE_EXCLUDES.has(sourceFile)) {
    return { notFound: true };
  }

  const html = fs.readFileSync(filePath, "utf8");
  const title = extractMatch(/<title>([\s\S]*?)<\/title>/i, html, "Pure Reach Innovation");
  const description = extractMatch(
    /<meta\s+name=["']description["']\s+content=["']([\s\S]*?)["']\s*\/?>/i,
    html,
    ""
  );
  const canonical = extractMatch(
    /<link\s+rel=["']canonical["']\s+href=["']([\s\S]*?)["']\s*\/?>/i,
    html,
    ""
  );
  const htmlClassName = extractMatch(/<html[^>]*class=["']([\s\S]*?)["'][^>]*>/i, html, "");
  const bodyClassName = extractMatch(/<body[^>]*class=["']([\s\S]*?)["'][^>]*>/i, html, "");
  const rawBodyMarkup = extractMatch(/<body[^>]*>([\s\S]*?)<\/body>/i, html, "");
  const bodyMarkup = rawBodyMarkup.replace(
    /<script[^>]*src=["']\/?main\.js["'][^>]*>\s*<\/script>/gi,
    ""
  );
  const keywords = extractMatch(
    /<meta\s+name=["']keywords["']\s+content=["']([\s\S]*?)["']\s*\/?>/i,
    html,
    ""
  );
  const ogTags = Array.from(
    html.matchAll(/<meta\s+property=["'](og:[^"']+)["']\s+content=["']([\s\S]*?)["']\s*\/?>/gi)
  ).map((match) => ({ property: match[1].trim(), content: match[2].trim() }));
  const twitterTags = Array.from(
    html.matchAll(/<meta\s+name=["'](twitter:[^"']+)["']\s+content=["']([\s\S]*?)["']\s*\/?>/gi)
  ).map((match) => ({ name: match[1].trim(), content: match[2].trim() }));
  const ldJsonBlocks = extractAll(
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
    html
  );
  const tailwindConfig = extractMatch(
    /<script[^>]*id=["']tailwind-config["'][^>]*>([\s\S]*?)<\/script>/i,
    html,
    ""
  );

  return {
    props: {
      bodyMarkup,
      bodyClassName,
      canonical,
      description,
      htmlClassName,
      keywords,
      ldJsonBlocks,
      ogTags,
      sourceFile,
      tailwindConfig,
      title,
      twitterTags,
    },
  };
}

export default function StaticHtmlPage({
  bodyMarkup,
  bodyClassName,
  canonical,
  description,
  htmlClassName,
  keywords,
  ldJsonBlocks,
  ogTags,
  tailwindConfig,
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
        {description ? <meta name="description" content={description} /> : null}
        {keywords ? <meta name="keywords" content={keywords} /> : null}
        {canonical ? <link rel="canonical" href={canonical} /> : null}
        {(ogTags || []).map((tag) => (
          <meta key={tag.property} property={tag.property} content={tag.content} />
        ))}
        {(twitterTags || []).map((tag) => (
          <meta key={tag.name} name={tag.name} content={tag.content} />
        ))}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Plus+Jakarta+Sans:wght@700;800&family=Manrope:wght@400;500;600;700&display=swap" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0" />
        <link rel="stylesheet" href="/style.css" />
        {ldJsonBlocks.map((json, index) => (
          <script
            key={`ld-json-${index}`}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: json }}
          />
        ))}
      </Head>
      {tailwindConfig ? (
        <Script
          src="https://cdn.tailwindcss.com?plugins=forms,container-queries"
          strategy="beforeInteractive"
        />
      ) : null}
      {tailwindConfig ? (
        <Script
          id="tailwind-config"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: tailwindConfig }}
        />
      ) : null}
      <div dangerouslySetInnerHTML={{ __html: bodyMarkup }} />
      <Script src="/main.js" strategy="afterInteractive" />
    </>
  );
}
