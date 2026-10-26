export interface ScrapedWebsiteContext {
  url: string;
  title: string;
  description: string;
  ogImage: string | null;
  headings: string[];
  faqs: { question: string; answer: string }[];
  images: string[];
  mainTextSnippet: string;
}

/**
 * Normalizes user-entered URL
 */
function normalizeUrl(input: string): string {
  let url = input.trim();
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    url = "https://" + url;
  }
  return url;
}

/**
 * Resolves a relative URL against a base URL
 */
function resolveUrl(base: string, relative: string): string | null {
  try {
    if (!relative || relative.startsWith("data:") || relative.startsWith("blob:")) {
      return null;
    }
    return new URL(relative, base).href;
  } catch {
    return null;
  }
}

/**
 * Strips HTML tags and entities
 */
function stripHtml(html: string): string {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

import { safeFetchWithSSRFProtection } from "@/lib/security/ssrf";

/**
 * Scrapes website for metadata, headings, FAQs, and product/hero images
 */
export async function scrapeWebsiteContext(targetUrl: string): Promise<ScrapedWebsiteContext> {
  const url = normalizeUrl(targetUrl);

  try {
    const { text: html } = await safeFetchWithSSRFProtection(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 MyLinkBot/1.0",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      timeoutMs: 10000,
      maxSizeBytes: 5 * 1024 * 1024,
    });

    // 1. Title
    let title = "";
    const ogTitleMatch = html.match(/<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i) ||
      html.match(/<meta\s+content=["']([^"']+)["']\s+property=["']og:title["']/i);
    if (ogTitleMatch) {
      title = ogTitleMatch[1];
    } else {
      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      title = titleMatch ? titleMatch[1].trim() : "";
    }

    // 2. Description
    let description = "";
    const ogDescMatch = html.match(/<meta\s+property=["']og:description["']\s+content=["']([^"']+)["']/i) ||
      html.match(/<meta\s+content=["']([^"']+)["']\s+property=["']og:description["']/i);
    if (ogDescMatch) {
      description = ogDescMatch[1];
    } else {
      const metaDescMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i) ||
        html.match(/<meta\s+content=["']([^"']+)["']\s+name=["']description["']/i);
      description = metaDescMatch ? metaDescMatch[1].trim() : "";
    }

    // 3. OG Image
    let ogImage: string | null = null;
    const ogImgMatch = html.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i) ||
      html.match(/<meta\s+content=["']([^"']+)["']\s+property=["']og:image["']/i);
    if (ogImgMatch) {
      ogImage = resolveUrl(url, ogImgMatch[1]);
    }

    // 4. Headings (h1, h2, h3)
    const headings: string[] = [];
    const headingMatches = Array.from(html.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi));
    for (const match of headingMatches) {
      const text = stripHtml(match[1]);
      if (text.length > 5 && text.length < 150 && !headings.includes(text)) {
        headings.push(text);
        if (headings.length >= 15) break;
      }
    }

    // 5. FAQs Extraction (HTML <details>, schema FAQ, or common question patterns)
    const faqs: { question: string; answer: string }[] = [];

    // 5a. Schema JSON-LD FAQ
    const jsonLdMatches = Array.from(
      html.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)
    );
    for (const jm of jsonLdMatches) {
      try {
        const parsed = JSON.parse(jm[1]);
        const checkSchema = (item: any) => {
          if (item?.["@type"] === "FAQPage" && Array.isArray(item.mainEntity)) {
            for (const q of item.mainEntity) {
              const qText = q?.name || q?.question;
              const aText = q?.acceptedAnswer?.text || q?.answer;
              if (qText && aText) {
                faqs.push({ question: stripHtml(qText), answer: stripHtml(aText) });
              }
            }
          }
        };
        if (Array.isArray(parsed)) parsed.forEach(checkSchema);
        else checkSchema(parsed);
      } catch {
        // ignore JSON parse error in ld+json
      }
    }

    // 5b. <details><summary>Q</summary>A</details>
    if (faqs.length < 5) {
      const detailsMatches = Array.from(
        html.matchAll(/<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi)
      );
      for (const dm of detailsMatches) {
        const q = stripHtml(dm[1]);
        const a = stripHtml(dm[2]);
        if (q.length > 5 && a.length > 5) {
          faqs.push({ question: q, answer: a });
          if (faqs.length >= 10) break;
        }
      }
    }

    // 6. High-Quality Images (filtering out icons, trackers, avatars)
    const imageCandidates: string[] = [];
    if (ogImage) {
      imageCandidates.push(ogImage);
    }

    const imgMatches = Array.from(html.matchAll(/<img\s+[^>]*src=["']([^"']+)["'][^>]*>/gi));
    for (const im of imgMatches) {
      const rawSrc = im[1];
      const resolved = resolveUrl(url, rawSrc);
      if (
        resolved &&
        !resolved.includes(".svg") &&
        !resolved.includes("favicon") &&
        !resolved.includes("avatar") &&
        !resolved.includes("icon") &&
        !resolved.includes("tracking") &&
        !resolved.includes("1x1") &&
        !imageCandidates.includes(resolved)
      ) {
        imageCandidates.push(resolved);
        if (imageCandidates.length >= 8) break;
      }
    }

    // 7. Text Snippet for additional context
    const cleanBody = stripHtml(html).slice(0, 3000);

    return {
      url,
      title: title || new URL(url).hostname,
      description,
      ogImage,
      headings,
      faqs: faqs.slice(0, 8),
      images: imageCandidates.slice(0, 6),
      mainTextSnippet: cleanBody,
    };
  } catch (err: any) {
    console.warn("Website scraper error for:", targetUrl, err.message);
    // Return gracefully with domain info so user isn't blocked if website is protected
    try {
      const parsed = new URL(url);
      return {
        url,
        title: parsed.hostname,
        description: `Content from ${parsed.hostname}`,
        ogImage: null,
        headings: [],
        faqs: [],
        images: [],
        mainTextSnippet: `Target website domain: ${parsed.hostname}`,
      };
    } catch {
      return {
        url: targetUrl,
        title: targetUrl,
        description: "",
        ogImage: null,
        headings: [],
        faqs: [],
        images: [],
        mainTextSnippet: "",
      };
    }
  }
}
