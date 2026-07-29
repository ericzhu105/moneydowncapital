import "server-only";

import sanitizeHtml from "sanitize-html";

const ALLOWED_TAGS = [
  "p",
  "br",
  "span",
  "strong",
  "em",
  "b",
  "i",
  "u",
  "s",
  "sup",
  "sub",
  "h1",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "blockquote",
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  "a",
];

/** Add the site's gain/loss spans to already-escaped text nodes only. */
function colorizeText(text: string): string {
  const losses = text.replace(
    /(\(\$[\d,]+(?:\.\d{2})?\)|[−-]\s?\$[\d,]+(?:\.\d{2})?|[−-]\s?[\d,]+(?:\.\d{1,2})?%)/g,
    '<span class="fig-neg">$1</span>',
  );
  return losses.replace(
    /(\+\s?\$[\d,]+(?:\.\d{2})?|\+\s?[\d,]+(?:\.\d{1,2})?%)/g,
    '<span class="fig-pos">$1</span>',
  );
}

/**
 * Google Docs exports carry emphasis as generated CSS classes. Promote only
 * bold/italic spans to semantic markup before the sanitizer removes classes.
 */
function preserveEmphasis(body: string, source: string): string {
  const style = source.match(/<style[^>]*>([\s\S]*?)<\/style>/i)?.[1] ?? "";
  const bold = new Set<string>();
  const italic = new Set<string>();
  const ruleRe = /\.([A-Za-z0-9_-]+)\s*\{([^}]*)\}/g;
  let rule: RegExpExecArray | null;

  while ((rule = ruleRe.exec(style))) {
    const declarations = rule[2];
    if (/font-weight\s*:\s*(?:700|800|900|bold)/i.test(declarations)) {
      bold.add(rule[1]);
    }
    if (/font-style\s*:\s*italic/i.test(declarations)) {
      italic.add(rule[1]);
    }
  }

  if (bold.size === 0 && italic.size === 0) return body;

  return body.replace(
    /<span class="([^"]*)">([\s\S]*?)<\/span>/g,
    (whole, classes: string, inner: string) => {
      const names = classes.split(/\s+/).filter(Boolean);
      const isBold = names.some((name) => bold.has(name));
      const isItalic = names.some((name) => italic.has(name));
      if (!isBold && !isItalic) return whole;

      let out = inner;
      if (isItalic) out = `<em>${out}</em>`;
      if (isBold) out = `<strong>${out}</strong>`;
      return `<span>${out}</span>`;
    },
  );
}

/**
 * Reduce a Google Docs HTML export to a small semantic allowlist. Parsing with
 * sanitize-html avoids the malformed-tag and unquoted-attribute bypasses that
 * regex-only filtering cannot safely cover.
 */
export function sanitizeDocHtml(source: string): string {
  const body = source.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? source;
  const emphasized = preserveEmphasis(body, source)
    .replace(
      /Status:\s*Audited(?:\s*(?:&|&amp;)\s*Verified)?/gi,
      "Status: Management-Reported",
    )
    .replace(
      /This management report is an Audited summary/gi,
      "This management report is a management-prepared summary",
    );

  return sanitizeHtml(emphasized, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan", "scope"],
    },
    allowedSchemes: ["https", "mailto"],
    allowProtocolRelative: false,
    allowVulnerableTags: false,
    disallowedTagsMode: "discard",
    enforceHtmlBoundary: false,
    nestingLimit: 30,
    parseStyleAttributes: false,
    textFilter: colorizeText,
    transformTags: {
      a: (tagName, attributes) => ({
        tagName,
        attribs: {
          ...(attributes.href ? { href: attributes.href } : {}),
          ...(attributes.title ? { title: attributes.title } : {}),
          target: "_blank",
          rel: "noopener noreferrer",
        },
      }),
    },
  }).trim();
}
