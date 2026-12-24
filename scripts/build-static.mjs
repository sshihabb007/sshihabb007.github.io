#!/usr/bin/env node
/**
 * Zero-dependency static component baker & sitemap synchronizer.
 *
 * - Reads components/header.html, components/footer.html, and components/tool-cta.html
 * - Rewrites {{basePath}} / {{BASE_PATH}} per page depth (./, ../, / for 404.html)
 * - Stamps static HTML between:
 *     <!-- @component:header:start -->...<!-- @component:header:end -->
 *     <!-- @component:footer:start -->...<!-- @component:footer:end -->
 *     <!-- @component:tool-cta:start slug="<slug>" -->...<!-- @component:tool-cta:end -->
 * - Removes redundant <noscript> nav/footer fallback wrappers (zero duplicate landmarks)
 * - Syncs sitemap.xml with exact existing public pages (17 in nwan, 15 in v5)
 * - 100% idempotent; supports `--check` (dry-run CI gate) and `--date=YYYY-MM-DD`
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const CHECK_ONLY = args.includes('--check');
const dateArg = args.find((a) => a.startsWith('--date='));
const LASTMOD_DATE = dateArg ? dateArg.slice('--date='.length).trim() : '2026-12-21';

if (!/^\d{4}-\d{2}-\d{2}$/.test(LASTMOD_DATE)) {
  console.error(`[build-static] Invalid --date value "${LASTMOD_DATE}" (expected YYYY-MM-DD).`);
  process.exit(1);
}

const SITE_ORIGIN = 'https://sshihabb007.github.io';

const EXCLUDED_DIRS = new Set([
  '.git',
  '.github',
  '.well-known',
  '_site',
  'asset',
  'components',
  'css',
  'docs',
  'js',
  'node_modules',
  'scripts',
  'vendor',
]);

const CANONICAL_ROUTES = [
  { file: 'index.html', loc: `${SITE_ORIGIN}/` },
  { file: 'front/projects.html', loc: `${SITE_ORIGIN}/front/projects` },
  { file: 'front/certifications.html', loc: `${SITE_ORIGIN}/front/certifications` },
  { file: 'front/contact.html', loc: `${SITE_ORIGIN}/front/contact` },
  { file: 'tools/index.html', loc: `${SITE_ORIGIN}/tools/` },
  { file: 'tax-calculator/index.html', loc: `${SITE_ORIGIN}/tax-calculator/` },
  { file: 'land-calculator/index.html', loc: `${SITE_ORIGIN}/land-calculator/` },
  { file: 'currency-converter/index.html', loc: `${SITE_ORIGIN}/currency-converter/` },
  { file: 'advanced-calculator/index.html', loc: `${SITE_ORIGIN}/advanced-calculator/` },
  { file: 'qr-generator/index.html', loc: `${SITE_ORIGIN}/qr-generator/` },
  { file: 'audio-to-text/index.html', loc: `${SITE_ORIGIN}/audio-to-text/` },
  { file: 'compressor/index.html', loc: `${SITE_ORIGIN}/compressor/` },
  { file: 'power-calculator/index.html', loc: `${SITE_ORIGIN}/power-calculator/` },
  { file: 'age-calculator/index.html', loc: `${SITE_ORIGIN}/age-calculator/` },
  { file: 'bmi-calculator/index.html', loc: `${SITE_ORIGIN}/bmi-calculator/` },
  { file: 'universal-downloader/index.html', loc: `${SITE_ORIGIN}/universal-downloader/` },
  { file: 'teleprompter/index.html', loc: `${SITE_ORIGIN}/teleprompter/` },
];

const TOOL_CTA_CATALOG = {
  tools: {
    service: 'custom-web-apps',
    heading: 'Need a Custom Web Tool, AI Workflow, or Browser Extension?',
    body: 'I engineer bespoke business calculators, Gemini Live AI platforms, Chrome/Brave MV3 extensions, and Rust/C# desktop tools — shipped clean with direct engineer support.',
  },
  'tax-calculator': {
    service: 'custom-web-apps',
    heading: 'Need a Custom Financial Calculator, ERP Module, or Web App?',
    body: 'I build accurate tax, payroll, pricing, and SaaS web platforms with React, Next.js, Node.js, and PostgreSQL tailored to your exact business rules.',
  },
  'land-calculator': {
    service: 'custom-web-apps',
    heading: 'Building a Real Estate Portal, Property Calculator, or Custom Web App?',
    body: 'From interactive land and mortgage calculators to full WordPress, Next.js, and CRM property portals — get a tailored scope and quote within 24 hours.',
  },
  'currency-converter': {
    service: 'custom-web-apps',
    heading: 'Need Live FX Integration, Multi-Currency E-Commerce, or Custom APIs?',
    body: 'I engineer fast, offline-resilient web apps, payment gateway integrations, and backend APIs for businesses across Australia, the UK, Bangladesh, and worldwide.',
  },
  'advanced-calculator': {
    service: 'custom-web-apps',
    heading: 'Need an Interactive EdTech Tool, STEM Simulator, or Custom Platform?',
    body: 'I build production learning platforms, interactive math/engineering apps, and AI tutoring systems (like aielts.com.au) with clean performance and accessibility.',
  },
  'qr-generator': {
    service: 'custom-web-apps',
    heading: 'Need Branded QR Workflows, Inventory Tracking, or Custom Business Software?',
    body: 'Turn static QR codes into dynamic inventory, ticketing, CRM, or authentication pipelines built cleanly with React, Node.js, PHP/Laravel, or PostgreSQL.',
  },
  'audio-to-text': {
    service: 'ai-voice-agents',
    heading: 'Want Custom AI Voice, Gemini Live, or On-Device Whisper Integration?',
    body: 'I build real-time Gemini Live voice apps, Vertex AI scoring engines, local WebGPU/WASM Whisper tools, and autonomous OpenClaw workflows for production teams.',
  },
  compressor: {
    service: 'browser-desktop-tools',
    heading: 'Need a Browser Media Pipeline, Chrome Extension, or Desktop Utility?',
    body: 'From zero-upload FFmpeg.wasm studios to Manifest V3 Chrome/Brave extensions (MediaMan) and native Rust/C# Windows tools — engineered for speed and privacy.',
  },
  'power-calculator': {
    service: 'custom-web-apps',
    heading: 'Need an Interactive Tariff, Pricing, or Hardware Estimator for Your Site?',
    body: 'Interactive calculators attract high-intent organic search traffic and convert leads. I build custom SEO-ready calculators and full-stack web apps end to end.',
  },
  'age-calculator': {
    service: 'custom-web-apps',
    heading: 'Need a Fast, SEO-Ready Utility App or Custom Business Website?',
    body: 'I build high-speed static sites, PWAs, WordPress platforms, and full-stack SaaS applications engineered for Core Web Vitals, accessibility, and search visibility.',
  },
  'bmi-calculator': {
    service: 'custom-web-apps',
    heading: 'Building a Healthcare, Aged-Care, or Clinic Website with Interactive Tools?',
    body: 'With live production experience on Australian aged-care platforms (silversprig.com.au), I build accessible healthcare sites, intake workflows, and interactive patient tools.',
  },
  'universal-downloader': {
    service: 'browser-desktop-tools',
    heading: 'Need a Custom Download Engine, Chrome/Brave Extension, or Rust/C# Desktop App?',
    body: 'Creator of MHS Download Manager (Rust & C#), MediaMan MV3, and MASTER VPN PRO — available to engineer custom desktop utilities, browser extensions, and edge APIs.',
  },
  teleprompter: {
    service: 'browser-desktop-tools',
    heading: 'Need a Custom Browser Studio, Floating PiP Tool, or Video Workflow?',
    body: 'From always-on-top Picture-in-Picture web apps and WebRTC/MediaRecorder studios to Manifest V3 Chrome extensions and Rust/C# desktop tools — engineered for speed and privacy.',
  },
};

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function escapeHtmlText(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function detectEol(text) {
  const crlf = (text.match(/\r\n/g) || []).length;
  const lf = (text.match(/(?<!\r)\n/g) || []).length;
  return crlf > lf ? '\r\n' : '\n';
}

function normalizeEol(text, eol) {
  return text.replace(/\r\n/g, '\n').replace(/\n/g, eol);
}

function computeBasePath(relPosix) {
  if (relPosix === '404.html') return '/';
  const parts = relPosix.split('/');
  if (parts.length <= 1) return './';
  return '../'.repeat(parts.length - 1);
}

function inferToolSlug(relPosix) {
  const parts = relPosix.split('/');
  if (parts.length === 2 && parts[1] === 'index.html' && TOOL_CTA_CATALOG[parts[0]]) {
    return parts[0];
  }
  return 'tools';
}

function discoverHtmlFiles(dir = ROOT, relPrefix = '') {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(entry.name)) continue;
      results.push(...discoverHtmlFiles(abs, rel));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) {
      results.push({ abs, rel });
    }
  }
  return results.sort((a, b) => a.rel.localeCompare(b.rel));
}

function renderBasePartial(template, basePath) {
  const rendered = template.replace(/\{\{base_?path\}\}/gi, basePath).trim();
  const leftover = rendered.match(/\{\{[A-Za-z0-9_]+\}\}/g);
  if (leftover) {
    throw new Error(`Unresolved placeholder(s) in component partial: ${leftover.join(', ')}`);
  }
  return rendered;
}

function renderToolCta(template, slug, basePath) {
  const entry = TOOL_CTA_CATALOG[slug] || TOOL_CTA_CATALOG.tools;
  const primaryHref = `${basePath}front/contact?service=${encodeURIComponent(entry.service)}&from=${encodeURIComponent(slug)}`;
  const secondaryHref = `${basePath}#services`;

  const rendered = template
    .replace(/\{\{base_?path\}\}/gi, basePath)
    .replace(/\{\{TOOL_SLUG\}\}/g, escapeHtmlText(slug))
    .replace(/\{\{CTA_HEADING\}\}/g, escapeHtmlText(entry.heading))
    .replace(/\{\{CTA_BODY\}\}/g, escapeHtmlText(entry.body))
    .replace(/\{\{CTA_PRIMARY_HREF\}\}/g, primaryHref)
    .replace(/\{\{CTA_SECONDARY_HREF\}\}/g, secondaryHref)
    .trim();

  const leftover = rendered.match(/\{\{[A-Za-z0-9_]+\}\}/g);
  if (leftover) {
    throw new Error(`Unresolved placeholder(s) in tool-cta.html for "${slug}": ${leftover.join(', ')}`);
  }
  return rendered;
}

function stripRedundantNoscriptNavFooter(html, bakedHeader, bakedFooter) {
  return html.replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, (block) => {
    if (bakedHeader && /<nav\b/i.test(block)) return '';
    if (bakedFooter && /<footer\b/i.test(block)) return '';
    return block;
  });
}

function buildSitemapXml() {
  const existing = CANONICAL_ROUTES.filter((r) => fs.existsSync(path.join(ROOT, r.file)));
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];
  for (const route of existing) {
    lines.push('    <url>');
    lines.push(`        <loc>${route.loc}</loc>`);
    lines.push(`        <lastmod>${LASTMOD_DATE}</lastmod>`);
    lines.push('    </url>');
  }
  lines.push('</urlset>');
  return `${lines.join('\n')}\n`;
}

function main() {
  const headerPath = path.join(ROOT, 'components', 'header.html');
  const footerPath = path.join(ROOT, 'components', 'footer.html');
  const toolCtaPath = path.join(ROOT, 'components', 'tool-cta.html');

  if (!fs.existsSync(headerPath) || !fs.existsSync(footerPath)) {
    console.error('[build-static] Missing components/header.html or components/footer.html.');
    process.exit(1);
  }

  const headerTpl = fs.readFileSync(headerPath, 'utf8');
  const footerTpl = fs.readFileSync(footerPath, 'utf8');
  const toolCtaTpl = fs.existsSync(toolCtaPath) ? fs.readFileSync(toolCtaPath, 'utf8') : null;

  const htmlFiles = discoverHtmlFiles();
  const changed = [];
  const warnings = [];
  let headerStampedCount = 0;
  let footerStampedCount = 0;
  let ctaStampedCount = 0;

  for (const { abs, rel } of htmlFiles) {
    const raw = fs.readFileSync(abs, 'utf8');
    const eol = detectEol(raw);
    const defaultBasePath = computeBasePath(rel);
    let next = raw;
    let bakedHeader = false;
    let bakedFooter = false;

    const headerMarkerRe = /([ \t]*)<!--\s*@component:header:start(?:\s+basepath=["']([^"']+)["'])?\s*-->[\s\S]*?<!--\s*@component:header:end\s*-->/g;
    if (headerMarkerRe.test(next)) {
      next = next.replace(headerMarkerRe, (_m, indent, explicitBp) => {
        const bp = explicitBp || defaultBasePath;
        const openTag = explicitBp
          ? `<!-- @component:header:start basepath="${explicitBp}" -->`
          : '<!-- @component:header:start -->';
        const baked = normalizeEol(renderBasePartial(headerTpl, bp), eol);
        bakedHeader = true;
        headerStampedCount++;
        return `${indent}${openTag}${eol}${baked}${eol}${indent}<!-- @component:header:end -->`;
      });
    } else {
      const legacyHeaderRe = /([ \t]*)<div\b[^>]*\bid=["']site-header["'][^>]*>(?:\s*<noscript\b[^>]*>[\s\S]*?<\/noscript>)?\s*<\/div>/i;
      if (legacyHeaderRe.test(next)) {
        next = next.replace(legacyHeaderRe, (_m, indent) => {
          const baked = normalizeEol(renderBasePartial(headerTpl, defaultBasePath), eol);
          bakedHeader = true;
          headerStampedCount++;
          return `${indent}<!-- @component:header:start -->${eol}${baked}${eol}${indent}<!-- @component:header:end -->`;
        });
      } else {
        warnings.push(`${rel}: no header marker or #site-header container found`);
      }
    }

    const footerMarkerRe = /([ \t]*)<!--\s*@component:footer:start(?:\s+basepath=["']([^"']+)["'])?\s*-->[\s\S]*?<!--\s*@component:footer:end\s*-->/g;
    if (footerMarkerRe.test(next)) {
      next = next.replace(footerMarkerRe, (_m, indent, explicitBp) => {
        const bp = explicitBp || defaultBasePath;
        const startComment = explicitBp
          ? `<!-- @component:footer:start basepath="${explicitBp}" -->`
          : '<!-- @component:footer:start -->';
        const baked = normalizeEol(renderBasePartial(footerTpl, bp), eol);
        bakedFooter = true;
        footerStampedCount++;
        return `${indent}${startComment}${eol}${baked}${eol}${indent}<!-- @component:footer:end -->`;
      });
    } else {
      const legacyFooterRe = /([ \t]*)<div\b[^>]*\bid=["']site-footer["'][^>]*>(?:\s*<noscript\b[^>]*>[\s\S]*?<\/noscript>)?\s*<\/div>/i;
      if (legacyFooterRe.test(next)) {
        next = next.replace(legacyFooterRe, (_m, indent) => {
          const baked = normalizeEol(renderBasePartial(footerTpl, defaultBasePath), eol);
          bakedFooter = true;
          footerStampedCount++;
          return `${indent}<!-- @component:footer:start -->${eol}${baked}${eol}${indent}<!-- @component:footer:end -->`;
        });
      } else {
        warnings.push(`${rel}: no footer marker or #site-footer container found`);
      }
    }

    const ctaMarkerRe = /([ \t]*)<!--\s*@component:tool-cta:start(?:\s+slug=["']([^"']+)["'])?\s*-->([\s\S]*?)<!--\s*@component:tool-cta:end\s*-->/g;
    if (ctaMarkerRe.test(next)) {
      if (!toolCtaTpl) {
        throw new Error(`${rel} has @component:tool-cta markers, but components/tool-cta.html is missing.`);
      }
      next = next.replace(ctaMarkerRe, (_m, indent, markerSlug, inner) => {
        const attrMatch = inner.match(/data-tool-(?:slug|cta)=["']([^"']+)["']/i);
        const slug = markerSlug || (attrMatch ? attrMatch[1] : inferToolSlug(rel));
        const baked = normalizeEol(renderToolCta(toolCtaTpl, slug, defaultBasePath), eol);
        ctaStampedCount++;
        return `${indent}<!-- @component:tool-cta:start slug="${slug}" -->${eol}${baked}${eol}${indent}<!-- @component:tool-cta:end -->`;
      });
    }

    if (bakedHeader || bakedFooter) {
      next = stripRedundantNoscriptNavFooter(next, bakedHeader, bakedFooter);
    }

    if (next !== raw) {
      changed.push(rel);
      if (!CHECK_ONLY) {
        fs.writeFileSync(abs, next, 'utf8');
      }
    }
  }

  const sitemapPath = path.join(ROOT, 'sitemap.xml');
  const prevSitemap = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf8') : '';
  const sitemapEol = prevSitemap ? detectEol(prevSitemap) : '\n';
  const nextSitemap = normalizeEol(buildSitemapXml(), sitemapEol);
  if (nextSitemap !== prevSitemap) {
    changed.push('sitemap.xml');
    if (!CHECK_ONLY) {
      fs.writeFileSync(sitemapPath, nextSitemap, 'utf8');
    }
  }

  const routeCount = CANONICAL_ROUTES.filter((r) => fs.existsSync(path.join(ROOT, r.file))).length;
  const modeLabel = CHECK_ONLY ? 'CHECK' : 'BUILD';
  console.log(
    `[build-static:${modeLabel}] scanned=${htmlFiles.length} html | headers=${headerStampedCount} footers=${footerStampedCount} toolCtas=${ctaStampedCount} | sitemap=${routeCount} urls (${LASTMOD_DATE}) | changed=${changed.length}`,
  );
  if (changed.length > 0) {
    for (const f of changed) {
      console.log(`  ${CHECK_ONLY ? 'OUT-OF-SYNC' : 'UPDATED'}: ${f}`);
    }
  }
  for (const w of warnings) {
    console.warn(`  WARN: ${w}`);
  }

  if (CHECK_ONLY && changed.length > 0) {
    console.error('[build-static:CHECK] Files are out of sync. Run `node scripts/build-static.mjs`.');
    process.exit(1);
  }
}

main();
