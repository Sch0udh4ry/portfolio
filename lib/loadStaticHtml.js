import fs from "fs";
import path from "path";

const ROOT_DIR = process.cwd();

function extractMatch(pattern, source, fallback = "") {
  const match = source.match(pattern);
  return match ? match[1].trim() : fallback;
}

function extractAll(pattern, source) {
  return Array.from(source.matchAll(pattern))
    .map((match) => match[1].trim())
    .filter(Boolean);
}

export function loadStaticHtmlProps(sourceFile) {
  const filePath = path.join(ROOT_DIR, sourceFile);

  if (!fs.existsSync(filePath)) {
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
      title,
      twitterTags,
    },
  };
}
