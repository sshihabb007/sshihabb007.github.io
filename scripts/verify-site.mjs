#!/usr/bin/env node
/**
 * Comprehensive zero-regression portfolio & tools site validator.
 *
 * Usage:
 *   node scripts/verify-site.mjs                # Full end-to-end site gate (Wave 2 / CI)
 *   node scripts/verify-site.mjs --infra-only   # Verify GEO, CI, scripts, docs & invariants only (Wave 1)
 *   node scripts/verify-site.mjs --date=YYYY-MM-DD
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const INFRA_ONLY = args.includes('--infra-only');
const dateArg = args.find((a) => a.startsWith('--date='));
const EXPECTED_DATE = dateArg ? dateArg.slice('--date='.length).trim() : '2026-12-21';

const SITE_ORIGIN = 'https://sshihabb007.github.io';
const EXPECTED_OG_IMAGE = `${SITE_ORIGIN}/asset/og-card.jpg`;

const TOOL_DIRS = [
  'tax-calculator',
  'land-calculator',
  'currency-converter',
  'advanced-calculator',
  'qr-generator',
  'audio-to-text',
  'compressor',
  'power-calculator',
  'age-calculator',
  'bmi-calculator',
  'universal-downloader',
  'teleprompter',
];

const DAILY_USE_REQUIRED_FILES = [
  'compressor/ffmpeg-core.wasm',
  'compressor/ffmpeg-core.js',
  'compressor/ffmpeg-util.js',
  'compressor/ffmpeg.min.js',
  'compressor/coi-serviceworker.js',
  'audio-to-text/jfk.wav',
  'audio-to-text/test.wav',
];

const TIER_1_2_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-Web',
  'PerplexityBot',
  'Google-Extended',
  'GoogleOther',
  'Applebot-Extended',
  'Bingbot',
  'Amazonbot',
  'Meta-ExternalAgent',
];

const FORBIDDEN_OPSEC_NEEDLES = [
  { label: 'redacted client admin username', value: ['Locus', 'admin'].join('') },
  { label: 'redacted plugin filename', value: ['index', '-info.php'].join('') },
  { label: 'redacted backdoor filename', value: ['scor', 'pion.php'].join('') },
  { label: 'hardcoded ExchangeRate-API key', value: ['33a012bb', 'c92a1bbd', 'd4b387b0'].join('') },
  { label: 'excluded game reference', value: ['Race', 'Ambulence'].join('') },
  { label: 'excluded game subtitle', value: ['Ambulance', ' Rush'].join('') },
  { label: 'excluded game artifact', value: ['Ambulance', 'Rush'].join('') },
];

const V5_LOCKED_UI_FILES = ['css/style.css', 'js/theme.js', 'js/shihab-security.js'];
const V5_AOS_PAGES = ['index.html', 'front/projects.html', 'front/contact.html'];
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_KEY = '2317c5ec-8b5a-4914-83f1-862c1b11d9f8';

const BAD_WIKIDATA_QIDS = ['Q115678803', 'Q117031650', 'Q117069802'];
const REQUIRED_HOMEPAGE_WIKIDATA_QIDS = ['Q123688361', 'Q575650'];

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const failures = [];
const warnings = [];
let passedChecks = 0;

function check(ok, message) {
  if (ok) {
    passedChecks++;
  } else {
    failures.push(message);
  }
}

function warn(message) {
  warnings.push(message);
}

function decodeHtmlEntities(str) {
  return String(str)
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&ndash;/gi, '\u2013')
    .replace(/&mdash;/gi, '\u2014')
    .replace(/&middot;/gi, '\u00B7')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&copy;/gi, '\u00A9')
    .replace(/&#(\d+);/g, (_m, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_m, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/\s+/g, ' ')
    .trim();
}

function parseAttributes(tagText) {
  const attrs = {};
  const attrRe = /(?:^|\s)([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  const body = tagText.replace(/^<[a-zA-Z0-9-]+\s*/, '').replace(/\/?>$/, '');
  let m;
  while ((m = attrRe.exec(body)) !== null) {
    const key = m[1].toLowerCase();
    const val = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4] !== undefined ? m[4] : '';
    attrs[key] = val;
  }
  return attrs;
}

function stripNonDomBlocks(html, { stripNoscript = false, stripSvg = false } = {}) {
  let out = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, '');
  if (stripNoscript) {
    out = out.replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, '');
  }
  if (stripSvg) {
    out = out.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, '');
  }
  return out;
}

function existsExactCase(relPosix) {
  const clean = relPosix.replace(/^(?:\.\/|\/)+/, '');
  if (!clean || clean === '.') return true;
  const segments = clean.split('/').filter((seg) => seg && seg !== '.');
  let cur = ROOT;
  for (const seg of segments) {
    if (!fs.existsSync(cur) || !fs.statSync(cur).isDirectory()) return false;
    const entries = fs.readdirSync(cur);
    if (!entries.includes(seg)) return false;
    cur = path.join(cur, seg);
  }
  return true;
}

function resolveLocalHref(fromRelPosix, rawUrl) {
  const stripped = rawUrl.split('#')[0].split('?')[0].trim();
  if (!stripped) return { skip: true };
  if (/^(?:https?:|mailto:|tel:|data:|javascript:|blob:|\/\/)/i.test(stripped)) {
    return { skip: true };
  }
  if (/\{\{|\$\{/.test(stripped)) return { skip: true };

  let targetPosix;
  if (stripped.startsWith('/')) {
    targetPosix = path.posix.normalize(stripped).replace(/^\/+/, '');
  } else {
    const fromDir = path.posix.dirname(fromRelPosix);
    targetPosix = path.posix.normalize(path.posix.join(fromDir === '.' ? '' : fromDir, stripped));
  }

  if (targetPosix === '..' || targetPosix.startsWith('../')) {
    return { skip: false, exists: false, resolved: targetPosix };
  }

  targetPosix = targetPosix.replace(/^\.\/+/, '');

  if (targetPosix === '' || targetPosix === '.') {
    return { skip: false, exists: existsExactCase('index.html'), resolved: 'index.html' };
  }

  if (targetPosix.endsWith('/')) {
    const idx = `${targetPosix}index.html`;
    return { skip: false, exists: existsExactCase(idx), resolved: idx };
  }

  if (existsExactCase(targetPosix)) {
    const abs = path.join(ROOT, targetPosix);
    if (fs.statSync(abs).isDirectory()) {
      const idx = `${targetPosix}/index.html`;
      return { skip: false, exists: existsExactCase(idx), resolved: idx };
    }
    return { skip: false, exists: true, resolved: targetPosix };
  }

  if (!path.posix.extname(targetPosix) && existsExactCase(`${targetPosix}.html`)) {
    return { skip: false, exists: true, resolved: `${targetPosix}.html` };
  }

  return { skip: false, exists: false, resolved: targetPosix };
}

function readPngDimensions(absPath) {
  const buf = fs.readFileSync(absPath);
  if (buf.length < 24 || !buf.subarray(0, 8).equals(PNG_MAGIC)) {
    return { validPng: false, width: 0, height: 0 };
  }
  const chunkType = buf.subarray(12, 16).toString('ascii');
  if (chunkType !== 'IHDR') {
    return { validPng: false, width: 0, height: 0 };
  }
  return {
    validPng: true,
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function countVisibleWords(html) {
  const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  let region = bodyMatch ? bodyMatch[1] : html;
  region = stripNonDomBlocks(region, { stripNoscript: true, stripSvg: true });
  region = region
    .replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<select\b[^>]*>[\s\S]*?<\/select>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  const text = decodeHtmlEntities(region);
  const words = text.match(/[A-Za-z0-9\u0980-\u09FF]{2,}/g) || [];
  return words.length;
}

function walkTextFiles(dir, relPrefix = '', out = []) {
  const skipDirs = new Set(['.git', 'node_modules', '_site', 'vendor']);
  const textExts = new Set(['.html', '.htm', '.js', '.mjs', '.cjs', '.css', '.json', '.xml', '.txt', '.md', '.yml', '.yaml']);
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (skipDirs.has(entry.name)) continue;
      walkTextFiles(abs, rel, out);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (textExts.has(ext)) {
        out.push({ abs, rel });
      }
    }
  }
  return out;
}

function collectJsonLdNodes(obj, out = []) {
  if (!obj || typeof obj !== 'object') return out;
  if (Array.isArray(obj)) {
    for (const item of obj) collectJsonLdNodes(item, out);
    return out;
  }
  out.push(obj);
  for (const val of Object.values(obj)) {
    if (val && typeof val === 'object') collectJsonLdNodes(val, out);
  }
  return out;
}

function getTypes(node) {
  const t = node['@type'];
  if (!t) return [];
  return Array.isArray(t) ? t : [t];
}

function detectBranchProfile() {
  let gitBranch = '';
  try {
    gitBranch = execFileSync('git', ['branch', '--show-current'], { cwd: ROOT, encoding: 'utf8' }).trim();
  } catch {
    gitBranch = '';
  }

  const baseName = path.basename(ROOT).toLowerCase();
  const expectedBranch = baseName.includes('nwan') ? 'nwan' : baseName.includes('v5') ? 'v5' : gitBranch;
  const isNwan = expectedBranch === 'nwan' || fs.existsSync(path.join(ROOT, 'front', 'certifications.html'));
  return { gitBranch, expectedBranch, isNwan };
}

function verifyBranchAndInvariants(profile) {
  if (profile.gitBranch) {
    check(
      profile.gitBranch === profile.expectedBranch,
      `Git branch mismatch: expected "${profile.expectedBranch}", got "${profile.gitBranch}"`,
    );
  } else {
    warn('Git branch could not be determined (non-git checkout or detached HEAD).');
  }

  const hasCertPage = fs.existsSync(path.join(ROOT, 'front', 'certifications.html'));
  if (profile.expectedBranch === 'nwan') {
    check(hasCertPage, 'Branch nwan must contain front/certifications.html');
  } else if (profile.expectedBranch === 'v5') {
    check(!hasCertPage, 'Branch v5 must NOT contain front/certifications.html (branches must remain unmerged)');
  }

  for (const rel of DAILY_USE_REQUIRED_FILES) {
    const abs = path.join(ROOT, rel);
    const exists = fs.existsSync(abs);
    check(exists, `Daily-use file missing: ${rel}`);
    if (exists && rel.endsWith('.wasm')) {
      const size = fs.statSync(abs).size;
      check(size > 1_000_000, `Expected compressor/ffmpeg-core.wasm > 1 MB, got ${size} bytes`);
    }
  }
}

function verifyRobotsSitemapLlmsIndexNowCiDocs(profile) {
  const expectedPageCount = profile.isNwan ? 17 : 16;

  // 1. robots.txt
  const robotsPath = path.join(ROOT, 'robots.txt');
  check(fs.existsSync(robotsPath), 'Missing robots.txt');
  if (fs.existsSync(robotsPath)) {
    const robots = fs.readFileSync(robotsPath, 'utf8');
    for (const bot of TIER_1_2_CRAWLERS) {
      check(new RegExp(`User-agent:\\s*${bot}\\b`, 'i').test(robots), `robots.txt missing explicit User-agent block for ${bot}`);
    }
    check(/Allow:\s*\/llms\.txt\b/.test(robots), 'robots.txt missing explicit Allow: /llms.txt');
    check(/Allow:\s*\/llms-full\.txt\b/.test(robots), 'robots.txt missing explicit Allow: /llms-full.txt');
    check(
      /Content-Signal:\s*ai-train=yes,\s*search=yes,\s*ai-retrieval=yes/i.test(robots),
      'robots.txt missing required Content-Signal directive',
    );
    check(/Disallow:\s*\/components\//.test(robots), 'robots.txt missing Disallow: /components/');
    check(/Disallow:\s*\/docs\//.test(robots), 'robots.txt missing Disallow: /docs/');
    check(/Disallow:\s*\/asset\/shihabCV\.pdf/.test(robots), 'robots.txt missing Disallow: /asset/shihabCV.pdf');
    check(/User-agent:\s*Bytespider[\s\S]*?Disallow:\s*\//i.test(robots), 'robots.txt missing Bytespider Disallow: /');
    check(
      new RegExp(`Sitemap:\\s*${SITE_ORIGIN.replace(/\./g, '\\.')}/sitemap\\.xml`).test(robots),
      'robots.txt missing canonical Sitemap directive',
    );
  }

  // 2. sitemap.xml
  const sitemapPath = path.join(ROOT, 'sitemap.xml');
  const sitemapUrls = [];
  check(fs.existsSync(sitemapPath), 'Missing sitemap.xml');
  if (fs.existsSync(sitemapPath)) {
    const xml = fs.readFileSync(sitemapPath, 'utf8');
    check(!/<changefreq>/i.test(xml), 'sitemap.xml must not include deprecated <changefreq>');
    check(!/<priority>/i.test(xml), 'sitemap.xml must not include deprecated <priority>');
    const urlBlocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)];
    check(
      urlBlocks.length === expectedPageCount,
      `sitemap.xml URL count mismatch: expected ${expectedPageCount}, got ${urlBlocks.length}`,
    );
    for (const [, block] of urlBlocks) {
      const locMatch = block.match(/<loc>([^<]+)<\/loc>/);
      const lastmodMatch = block.match(/<lastmod>([^<]+)<\/lastmod>/);
      check(Boolean(locMatch), 'sitemap.xml <url> missing <loc>');
      check(
        Boolean(lastmodMatch && lastmodMatch[1].trim() === EXPECTED_DATE),
        `sitemap.xml <lastmod> mismatch for ${locMatch ? locMatch[1] : 'unknown'}: expected ${EXPECTED_DATE}, got ${lastmodMatch ? lastmodMatch[1] : 'missing'}`,
      );
      if (locMatch) sitemapUrls.push(locMatch[1].trim());
    }
    if (!profile.isNwan) {
      check(
        !sitemapUrls.some((u) => u.includes('/front/certifications')),
        'RESUME v5 sitemap.xml must NOT include nonexistent /front/certifications',
      );
    }
  }

  // 3. llms.txt & llms-full.txt
  for (const name of ['llms.txt', 'llms-full.txt']) {
    const abs = path.join(ROOT, name);
    check(fs.existsSync(abs), `Missing ${name}`);
    if (!fs.existsSync(abs)) continue;
    const text = fs.readFileSync(abs, 'utf8');
    const bqMatch = text.match(/^>\s*(.+)$/m);
    check(Boolean(bqMatch), `${name} missing opening blockquote`);
    if (bqMatch) {
      const bqText = bqMatch[1].trim();
      check(
        bqText.length > 40 && bqText.length < 200,
        `${name} blockquote must be < 200 chars (got ${bqText.length}): "${bqText}"`,
      );
      check(
        !/GamesPark/i.test(bqText),
        `${name} blockquote should lead with Senior Software Engineer/AI/Security positioning, not GamesPark`,
      );
    }
    check(text.includes('sshihabb007') && text.includes('sshihab007'), `${name} must mention both sshihabb007 and sshihab007`);
    check(/\b46\b/.test(text), `${name} must reference reconciled 46 technical skills`);
    check(/MHS-DOWNLOAD-MANAGER-RUST-/i.test(text) && /v2\.1\.0/.test(text), `${name} missing MHS Download Manager Rust v2.1.0`);
    check(/MHS-DOWNLOAD-MANAGER\b/.test(text) && /v1\.2\.4/.test(text), `${name} missing MHS Download Manager C# v1.2.4`);
    check(/MASTER VPN PRO/i.test(text) && /v1\.4\.0/.test(text), `${name} missing MASTER VPN PRO v1.4.0`);
    check(/MediaMan/i.test(text) && /v2\.4\.0/.test(text), `${name} missing MediaMan v2.4.0`);
    check(/Driver\+/i.test(text) && /v1\.0\.1/.test(text), `${name} missing Driver+ v1.0.1`);
    check(/READ\/tree\/enhanced007/i.test(text) && /v7\.1\.0/.test(text), `${name} missing REA Enhanced v7.1.0`);
    check(/GamesPark/i.test(text) && /Circle D-Pad/i.test(text), `${name} missing updated GamesPark details`);
    check(!/sbshihab24|unrelated gaming/i.test(text), `${name} must not mention sbshihab24 or unrelated gaming channels`);
    check(/UTC\+6/i.test(text), `${name} missing UTC+6 timezone overlap`);

    if (!profile.isNwan) {
      check(!text.includes('/front/certifications'), `RESUME v5 ${name} must NOT link nonexistent /front/certifications`);
      check(!text.includes('asset/badges/'), `RESUME v5 ${name} must NOT link nonexistent asset/badges/`);
    }
  }

  // 4. Root IndexNow key (NOT inside .well-known)
  const rootEntries = fs.readdirSync(ROOT);
  const keyFiles = rootEntries.filter((f) => /^[a-f0-9]{32}\.txt$/.test(f));
  check(keyFiles.length === 1, `Expected exactly 1 root 32-hex IndexNow key file, found ${keyFiles.length}`);
  if (keyFiles.length === 1) {
    const keyStem = keyFiles[0].replace(/\.txt$/, '');
    const keyBody = fs.readFileSync(path.join(ROOT, keyFiles[0]), 'utf8').trim();
    check(keyBody === keyStem, `IndexNow key file ${keyFiles[0]} body must match filename stem`);
  }
  const wellKnownDir = path.join(ROOT, '.well-known');
  if (fs.existsSync(wellKnownDir)) {
    const wkFiles = fs.readdirSync(wellKnownDir);
    check(
      !wkFiles.some((f) => /indexnow/i.test(f)),
      'IndexNow key must live at site root (/{key}.txt), NOT inside /.well-known/',
    );
  }

  // 5. .github/workflows/static.yml
  const wfPath = path.join(ROOT, '.github', 'workflows', 'static.yml');
  check(fs.existsSync(wfPath), 'Missing .github/workflows/static.yml');
  if (fs.existsSync(wfPath)) {
    const wf = fs.readFileSync(wfPath, 'utf8');
    check(!/\["v3",\s*"v4",\s*"v5",\s*"v6",\s*"main"\]/.test(wf), 'static.yml still contains unsafe multi-branch deploy trigger');
    check(/--exclude=['"]?docs\//.test(wf), 'static.yml must exclude docs/ from Pages upload');
    check(/--exclude=['"]?components\//.test(wf), 'static.yml must exclude components/ from Pages upload');
    check(/--exclude=['"]?scripts\//.test(wf), 'static.yml must exclude scripts/ from Pages upload');
    check(/--exclude=['"]?\.htaccess/.test(wf), 'static.yml must exclude .htaccess from Pages upload');
    check(/api\.indexnow\.org\/indexnow/.test(wf) && /\|\|\s*true/.test(wf), 'static.yml must include non-blocking IndexNow ping');
    if (profile.expectedBranch === 'v5') {
      check(!/^\s*push\s*:/m.test(wf), 'RESUME v5 static.yml must keep push deploy disabled so pushes to v5 never overwrite live nwan Pages');
      check(/^\s*workflow_dispatch\s*:/m.test(wf), 'RESUME v5 static.yml must retain manual workflow_dispatch trigger');
    }
  }

  // 6. Required scripts & docs
  check(fs.existsSync(path.join(ROOT, 'scripts', 'build-static.mjs')), 'Missing scripts/build-static.mjs');
  for (const docFile of [
    'docs/ARCHITECTURE.md',
    'docs/SEO-GEO-IMPROVEMENTS.md',
    'docs/BRANCH-MIGRATION-PLAYBOOK.md',
    'docs/PROJECTS-CHANGELOG.md',
  ]) {
    const abs = path.join(ROOT, docFile);
    check(fs.existsSync(abs) && fs.statSync(abs).size > 500, `Missing or incomplete ${docFile}`);
  }

  return { sitemapUrls };
}

function verifyOpsecAndSecrets(filesToScan) {
  for (const { abs, rel } of filesToScan) {
    if (rel === 'scripts/verify-site.mjs') continue;
    const text = fs.readFileSync(abs, 'utf8');
    for (const needle of FORBIDDEN_OPSEC_NEEDLES) {
      if (text.toLowerCase().includes(needle.value.toLowerCase())) {
        check(false, `Forbidden ${needle.label} found in ${rel}`);
      }
    }
  }
  passedChecks++;
}

function verifyManifestsAndIcons() {
  const qrIconPath = path.join(ROOT, 'qr-generator', 'icon.png');
  check(fs.existsSync(qrIconPath), 'Missing qr-generator/icon.png');
  if (fs.existsSync(qrIconPath)) {
    const info = readPngDimensions(qrIconPath);
    check(info.validPng, 'qr-generator/icon.png does not have valid PNG magic bytes (89 50 4E 47)');
  }

  const manifestPaths = ['manifest.json', ...TOOL_DIRS.map((d) => `${d}/manifest.json`)];
  check(manifestPaths.length === 13, `Expected 13 manifest.json files, configured ${manifestPaths.length}`);

  for (const relManifest of manifestPaths) {
    const abs = path.join(ROOT, relManifest);
    check(fs.existsSync(abs), `Missing ${relManifest}`);
    if (!fs.existsSync(abs)) continue;
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(abs, 'utf8'));
      passedChecks++;
    } catch (err) {
      check(false, `Invalid JSON in ${relManifest}: ${err.message}`);
      continue;
    }

    if (relManifest === 'manifest.json') {
      const rawStr = JSON.stringify(parsed);
      check(!/\b15\s+(?:open-source|tools)/i.test(rawStr), 'Root manifest.json still contains stale "15" tool count');
    }

    const icons = Array.isArray(parsed.icons) ? parsed.icons : [];
    check(icons.length > 0, `${relManifest} declares no icons`);
    for (const icon of icons) {
      const res = resolveLocalHref(relManifest, icon.src || '');
      check(!res.skip && res.exists, `${relManifest}: icon src "${icon.src}" not found (case-sensitive) -> ${res.resolved}`);
      if (!res.exists) continue;
      if (res.resolved.toLowerCase().endsWith('.png') && icon.sizes && /^\d+x\d+$/i.test(icon.sizes.trim())) {
        const dim = readPngDimensions(path.join(ROOT, res.resolved));
        check(dim.validPng, `${relManifest}: icon "${res.resolved}" is not a valid PNG`);
        if (dim.validPng) {
          const actual = `${dim.width}x${dim.height}`;
          check(
            actual === icon.sizes.trim().toLowerCase(),
            `${relManifest}: icon "${res.resolved}" declared sizes="${icon.sizes}" but actual PNG is ${actual}`,
          );
        }
      }
    }
  }
}

function verifyPreservedUiSecurityAndAdditiveCss(profile) {
  // 1. Verbatim HEAD preservation of classic v5 visual CSS, theme/cursor JS, and security JS
  if (!profile.isNwan) {
    try {
      const diffOut = execFileSync('git', ['diff', 'HEAD', '--', ...V5_LOCKED_UI_FILES], {
        cwd: ROOT,
        encoding: 'utf8',
      }).trim();
      check(
        diffOut.length === 0,
        `Locked HEAD UI/animation/security files were modified (git diff HEAD -- ${V5_LOCKED_UI_FILES.join(' ')} must be empty)`,
      );
    } catch (err) {
      check(false, `Unable to verify git diff HEAD for locked UI files: ${err.message}`);
    }
  }

  // 2. Owner-policy security script MUST stay enabled (ENABLE_SECURITY_PROTECTION = true)
  const secPath = path.join(ROOT, 'js', 'shihab-security.js');
  check(fs.existsSync(secPath), 'Missing js/shihab-security.js');
  if (fs.existsSync(secPath)) {
    const secText = fs.readFileSync(secPath, 'utf8');
    check(
      /ENABLE_SECURITY_PROTECTION\s*=\s*true\b/.test(secText),
      'js/shihab-security.js must keep ENABLE_SECURITY_PROTECTION = true per owner policy',
    );
  }

  // 3. Standalone additive-only css/content-sections.css must exist and never override HEAD selectors
  const additiveCssPath = path.join(ROOT, 'css', 'content-sections.css');
  check(fs.existsSync(additiveCssPath), 'Missing css/content-sections.css');
  if (fs.existsSync(additiveCssPath)) {
    const additiveCss = fs.readFileSync(additiveCssPath, 'utf8');
    const stripped = additiveCss.replace(/\/\*[\s\S]*?\*\//g, '');
    const allSelectors = [];
    let depth = 0;
    let buf = '';
    for (let i = 0; i < stripped.length; i++) {
      const ch = stripped[i];
      if (ch === '{') {
        const header = buf.trim();
        buf = '';
        if (header.startsWith('@')) {
          depth++;
        } else {
          for (const part of header.split(',')) {
            const sel = part.trim();
            if (sel) allSelectors.push(sel);
          }
          // Skip rule body until matching closing brace
          let ruleDepth = 1;
          while (i + 1 < stripped.length && ruleDepth > 0) {
            i++;
            if (stripped[i] === '{') ruleDepth++;
            else if (stripped[i] === '}') ruleDepth--;
          }
        }
      } else if (ch === '}') {
        buf = '';
        if (depth > 0) depth--;
      } else {
        buf += ch;
      }
    }
    check(allSelectors.length > 20, `css/content-sections.css parsed unexpectedly few selectors (${allSelectors.length})`);

    const forbiddenSelectorPatterns = [
      { label: ':root', re: /^:root\b/i },
      { label: 'html', re: /^html\b/i },
      { label: 'body', re: /^body\b/i },
      { label: 'bare h1-h6', re: /^h[1-6]\b/i },
      { label: '.navbar', re: /(?:^|[\s>+~])\.navbar\b/ },
      { label: '.btn-*', re: /(?:^|[\s>+~])\.btn(?:-[a-z0-9_-]+)?\b/ },
      { label: '.cursor-*', re: /(?:^|[\s>+~])\.cursor-[a-z0-9_-]+\b/ },
    ];
    for (const sel of allSelectors) {
      for (const rule of forbiddenSelectorPatterns) {
        check(
          !rule.re.test(sel),
          `css/content-sections.css must NOT override forbidden selector (${rule.label}): "${sel}"`,
        );
      }
    }

    // Verify zero collision with any top-level class selector in HEAD:css/style.css
    try {
      const headCss = execFileSync('git', ['show', 'HEAD:css/style.css'], { cwd: ROOT, encoding: 'utf8' });
      const headClasses = new Set([...headCss.matchAll(/\.([a-zA-Z_-][a-zA-Z0-9_-]*)/g)].map((m) => m[1]));
      for (const sel of allSelectors) {
        for (const m of sel.matchAll(/\.([a-zA-Z_-][a-zA-Z0-9_-]*)/g)) {
          check(
            !headClasses.has(m[1]),
            `css/content-sections.css must NOT override existing HEAD css/style.css class ".${m[1]}" in selector "${sel}"`,
          );
        }
      }
    } catch {
      warn('Could not read HEAD:css/style.css to cross-check additive selector isolation.');
    }
  }

  // 4. sw.js must precache css/content-sections.css, js/contact-form.js, and js/shihab-security.js
  const swPath = path.join(ROOT, 'sw.js');
  check(fs.existsSync(swPath), 'Missing sw.js');
  if (fs.existsSync(swPath)) {
    const swText = fs.readFileSync(swPath, 'utf8');
    check(
      /['"]\.\/css\/content-sections\.css\?v=1\.0['"]/.test(swText),
      'sw.js must precache ./css/content-sections.css?v=1.0',
    );
    check(
      /['"]\.\/js\/contact-form\.js\?v=1\.1['"]/.test(swText),
      'sw.js must precache ./js/contact-form.js?v=1.1',
    );
    check(/['"]\.\/js\/shihab-security\.js['"]/.test(swText), 'sw.js must precache ./js/shihab-security.js');
  }

  // 5. Web3Forms live contact delivery wired in js/contact-form.js with strict data.success === true check
  const contactJsPath = path.join(ROOT, 'js', 'contact-form.js');
  check(fs.existsSync(contactJsPath), 'Missing js/contact-form.js');
  if (fs.existsSync(contactJsPath)) {
    const contactJs = fs.readFileSync(contactJsPath, 'utf8');
    check(contactJs.includes(WEB3FORMS_ENDPOINT), `js/contact-form.js missing Web3Forms endpoint ${WEB3FORMS_ENDPOINT}`);
    check(contactJs.includes(WEB3FORMS_KEY), 'js/contact-form.js missing Web3Forms access_key');
    check(/data\.success\s*===\s*true/.test(contactJs), 'js/contact-form.js must check data.success === true before resetting form');
    check(/name="botcheck"|name='botcheck'|botcheck/.test(contactJs), 'js/contact-form.js missing botcheck honeypot handling');
  }

  check(fs.existsSync(path.join(ROOT, '.nojekyll')), 'Missing .nojekyll');
  check(fs.existsSync(path.join(ROOT, '.well-known', 'security.txt')), 'Missing .well-known/security.txt');
}

function verifyHtmlPages(profile, sitemapUrls) {
  const publicPages = [
    'index.html',
    'front/projects.html',
    ...(profile.isNwan ? ['front/certifications.html'] : []),
    'front/contact.html',
    'tools/index.html',
    ...TOOL_DIRS.map((d) => `${d}/index.html`),
  ];

  const allPages = [...publicPages, '404.html'];
  const canonicalsFound = new Set();

  for (const rel of allPages) {
    const abs = path.join(ROOT, rel);
    check(fs.existsSync(abs), `Missing HTML page: ${rel}`);
    if (!fs.existsSync(abs)) continue;

    const raw = fs.readFileSync(abs, 'utf8');
    const is404 = rel === '404.html';
    const isToolPage = TOOL_DIRS.some((d) => rel === `${d}/index.html`);
    const isContactPage = rel === 'front/contact.html';
    const isToolsHub = rel === 'tools/index.html';
    const isHome = rel === 'index.html';

    // Required additive stylesheet & security script; disallowed Play CDN
    const expectedSecSrc = is404 ? '/js/shihab-security.js' : isHome ? 'js/shihab-security.js' : '../js/shihab-security.js';
    const expectedAdditiveCss = is404
      ? '/css/content-sections.css'
      : isHome
        ? 'css/content-sections.css'
        : '../css/content-sections.css';

    if (!is404) {
      check(
        new RegExp(`<script\\b[^>]*src=["']${expectedSecSrc.replace(/\./g, '\\.')}(?:\\?[^"']*)?["']`, 'i').test(raw),
        `${rel}: missing required security script src="${expectedSecSrc}"`,
      );
    }
    check(
      new RegExp(`<link\\b[^>]*href=["']${expectedAdditiveCss.replace(/\./g, '\\.')}(?:\\?[^"']*)?["']`, 'i').test(raw),
      `${rel}: missing additive stylesheet href="${expectedAdditiveCss}?v=1.0"`,
    );
    check(!/cdn\.tailwindcss\.com/i.test(raw), `${rel}: still loads cdn.tailwindcss.com Play CDN`);

    // Original AOS animation assets preserved on index.html, front/projects.html, front/contact.html
    if (!profile.isNwan && V5_AOS_PAGES.includes(rel)) {
      check(/unpkg\.com\/aos@2\.3\.1\/dist\/aos\.css/i.test(raw), `${rel}: missing original AOS stylesheet (unpkg.com/aos@2.3.1/dist/aos.css)`);
      check(/unpkg\.com\/aos@2\.3\.1\/dist\/aos\.js/i.test(raw), `${rel}: missing original AOS script (unpkg.com/aos@2.3.1/dist/aos.js)`);
      check(/AOS\.init\s*\(/i.test(raw), `${rel}: missing AOS.init(...) call`);
      check(/\bdata-aos=["'][a-z-]+["']/i.test(raw), `${rel}: missing data-aos="..." animation attributes`);
    }

    // lang="en"
    check(/<html\b[^>]*\blang=["']en["']/i.test(raw), `${rel}: missing <html lang="en">`);

    // No redundant <noscript> nav/footer after baking
    for (const m of raw.matchAll(/<noscript\b[^>]*>([\s\S]*?)<\/noscript>/gi)) {
      check(!/<nav\b/i.test(m[1]), `${rel}: redundant <noscript><nav> wrapper remains`);
      check(!/<footer\b/i.test(m[1]), `${rel}: redundant <noscript><footer> wrapper remains`);
    }

    const dom = stripNonDomBlocks(raw, { stripNoscript: true, stripSvg: false });

    // Exactly 1x <nav> and 1x <footer>
    const navCount = (dom.match(/<nav\b/gi) || []).length;
    const footerCount = (dom.match(/<footer\b/gi) || []).length;
    check(navCount === 1, `${rel}: expected exactly 1 <nav>, got ${navCount}`);
    check(footerCount === 1, `${rel}: expected exactly 1 <footer>, got ${footerCount}`);

    // Exactly 1x <h1> and 0 heading skips
    const headingLevels = [...dom.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
    const h1Count = headingLevels.filter((lvl) => lvl === 1).length;
    check(h1Count === 1, `${rel}: expected exactly 1 <h1>, got ${h1Count}`);
    for (let i = 1; i < headingLevels.length; i++) {
      if (headingLevels[i] > headingLevels[i - 1] + 1) {
        check(false, `${rel}: heading level skip h${headingLevels[i - 1]} -> h${headingLevels[i]}`);
      }
    }

    // 0 duplicate IDs
    const seenIds = new Map();
    for (const m of dom.matchAll(/<[a-zA-Z0-9-]+\b[^>]*?(?<=\s)id=(?:"([^"]+)"|'([^']+)')/g)) {
      const id = (m[1] ?? m[2] ?? '').trim();
      if (!id) continue;
      seenIds.set(id, (seenIds.get(id) || 0) + 1);
    }
    const dupIds = [...seenIds.entries()].filter(([, c]) => c > 1).map(([id, c]) => `${id}(x${c})`);
    check(dupIds.length === 0, `${rel}: duplicate element IDs: ${dupIds.join(', ')}`);

    // 0 empty <img src="">
    for (const m of dom.matchAll(/<img\b[^>]*>/gi)) {
      const attrs = parseAttributes(m[0]);
      if ('src' in attrs) {
        check(attrs.src.trim().length > 0, `${rel}: empty <img src=""> found: ${m[0].slice(0, 120)}`);
      }
    }

    // 0 mixed content + local link/asset case-sensitive check
    for (const m of dom.matchAll(/<(?:a|link|script|img|source|iframe|audio|video)\b[^>]*>/gi)) {
      const tag = m[0];
      const attrs = parseAttributes(tag);
      for (const attrName of ['href', 'src', 'poster']) {
        if (!(attrName in attrs)) continue;
        const val = attrs[attrName].trim();
        if (!val) continue;
        if (/^http:\/\//i.test(val) && !/^http:\/\/(?:www\.w3\.org|sitemaps\.org|schema\.org)/i.test(val)) {
          check(false, `${rel}: mixed content http:// in ${attrName}="${val}"`);
        }
        const resolved = resolveLocalHref(rel, val);
        if (!resolved.skip) {
          check(resolved.exists, `${rel}: broken/case-mismatched local ${attrName}="${val}" (resolved: ${resolved.resolved})`);
          check(!/^components\//i.test(resolved.resolved), `${rel}: raw HTML must not link /components/: ${val}`);
        }
      }
      for (const setAttr of ['srcset', 'imagesrcset']) {
        if (!(setAttr in attrs)) continue;
        for (const candidate of attrs[setAttr].split(',')) {
          const urlPart = candidate.trim().split(/\s+/)[0];
          if (!urlPart) continue;
          const resolved = resolveLocalHref(rel, urlPart);
          if (!resolved.skip) {
            check(resolved.exists, `${rel}: broken/case-mismatched ${setAttr} entry "${urlPart}"`);
          }
        }
      }
    }

    // Parse <meta> & <link> tags from <head>
    const headMatch = raw.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i);
    const head = headMatch ? headMatch[1] : raw;
    const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map((m) => parseAttributes(m[0]));
    const links = [...head.matchAll(/<link\b[^>]*>/gi)].map((m) => parseAttributes(m[0]));
    const getMeta = (key, attr = 'name') =>
      metas.find((m) => (m[attr] || '').toLowerCase() === key.toLowerCase())?.content;

    if (is404) {
      const robotsMeta = getMeta('robots') || '';
      check(/noindex/i.test(robotsMeta), '404.html must include noindex in <meta name="robots">');
      continue;
    }

    // Skip link + main target
    check(/href=["']#main-content["']/i.test(dom), `${rel}: missing skip link href="#main-content"`);
    check(/\bid=["']main-content["']/i.test(dom), `${rel}: missing id="main-content" target`);

    // Title 30-60 chars
    const titleMatch = head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
    const titleText = titleMatch ? decodeHtmlEntities(titleMatch[1]) : '';
    check(
      titleText.length >= 30 && titleText.length <= 60,
      `${rel}: <title> length ${titleText.length} out of 30-60c range ("${titleText}")`,
    );

    // Description 120-160 chars
    const descText = decodeHtmlEntities(getMeta('description') || '');
    check(
      descText.length >= 120 && descText.length <= 160,
      `${rel}: meta description length ${descText.length} out of 120-160c range`,
    );

    // Zero obsolete meta keywords
    check(!metas.some((m) => (m.name || '').toLowerCase() === 'keywords'), `${rel}: remove obsolete <meta name="keywords">`);

    // Robots meta
    check(Boolean(getMeta('robots')), `${rel}: missing <meta name="robots">`);

    // Canonical matching sitemap
    const canonical = links.find((l) => (l.rel || '').toLowerCase().split(/\s+/).includes('canonical'))?.href?.trim();
    check(Boolean(canonical), `${rel}: missing <link rel="canonical">`);
    if (canonical) {
      check(!canonicalsFound.has(canonical), `${rel}: duplicate canonical "${canonical}"`);
      canonicalsFound.add(canonical);
      check(sitemapUrls.includes(canonical), `${rel}: canonical "${canonical}" missing from sitemap.xml`);
    }

    // OG & Twitter tags
    check(Boolean(getMeta('og:title', 'property')), `${rel}: missing og:title`);
    check(Boolean(getMeta('og:description', 'property')), `${rel}: missing og:description`);
    check(Boolean(getMeta('og:url', 'property')), `${rel}: missing og:url`);
    check(Boolean(getMeta('og:type', 'property')), `${rel}: missing og:type`);
    check(getMeta('og:image', 'property') === EXPECTED_OG_IMAGE, `${rel}: og:image must be ${EXPECTED_OG_IMAGE}`);
    check(Boolean(getMeta('twitter:card')), `${rel}: missing twitter:card`);
    check(Boolean(getMeta('twitter:title')), `${rel}: missing twitter:title`);
    check(Boolean(getMeta('twitter:description')), `${rel}: missing twitter:description`);
    check(getMeta('twitter:image') === EXPECTED_OG_IMAGE, `${rel}: twitter:image must be ${EXPECTED_OG_IMAGE}`);

    // Alternate llms.txt discovery link
    const hasLlmsLink = links.some(
      (l) =>
        (l.rel || '').toLowerCase().split(/\s+/).includes('alternate') &&
        (l.type || '').toLowerCase() === 'text/plain' &&
        (l.href || '').trim() === `${SITE_ORIGIN}/llms.txt`,
    );
    check(hasLlmsLink, `${rel}: missing <link rel="alternate" type="text/plain" href="${SITE_ORIGIN}/llms.txt">`);

    // Visible editorial word count >= 250 on contact & all 11 tools
    if (isContactPage || isToolPage) {
      const words = countVisibleWords(raw);
      check(words >= 250, `${rel}: visible word count ${words} is below minimum 250`);
    }

    // JSON-LD validation
    const ldBlocks = [...raw.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    check(ldBlocks.length >= 1, `${rel}: missing JSON-LD <script type="application/ld+json">`);

    const allNodes = [];
    const allRawLd = [];
    for (let i = 0; i < ldBlocks.length; i++) {
      const body = ldBlocks[i][1].trim();
      allRawLd.push(body);
      try {
        const parsed = JSON.parse(body);
        collectJsonLdNodes(parsed, allNodes);
        passedChecks++;
      } catch (err) {
        check(false, `${rel}: invalid JSON-LD block #${i + 1}: ${err.message}`);
      }
    }

    const joinedLd = allRawLd.join('\n');
    for (const badQid of BAD_WIKIDATA_QIDS) {
      check(!joinedLd.includes(badQid), `${rel}: unverified/wrong Wikidata QID ${badQid} found in JSON-LD`);
    }

    let hasDateModified = false;
    let hasFaqPage = false;
    let hasSearchAction = false;
    let hasPersonAltNames = false;

    for (const node of allNodes) {
      if ('primaryImageOfPage' in node) {
        check(
          typeof node.primaryImageOfPage === 'object' && node.primaryImageOfPage !== null,
          `${rel}: JSON-LD primaryImageOfPage must be an ImageObject, not a plain string`,
        );
      }
      if (typeof node.dateModified === 'string') {
        if (node.dateModified === EXPECTED_DATE) hasDateModified = true;
        else check(false, `${rel}: JSON-LD dateModified "${node.dateModified}" != expected "${EXPECTED_DATE}"`);
      }
      const types = getTypes(node);
      if (types.includes('FAQPage')) hasFaqPage = true;
      if (types.includes('SearchAction')) hasSearchAction = true;
      if (types.includes('Person') && Array.isArray(node.alternateName)) {
        const lowerAlts = node.alternateName.map((s) => String(s).toLowerCase());
        if (lowerAlts.includes('sshihabb007') && lowerAlts.includes('sshihab007')) {
          hasPersonAltNames = true;
        }
      }
    }

    check(hasDateModified, `${rel}: JSON-LD missing dateModified="${EXPECTED_DATE}"`);

    if (isHome) {
      check(hasPersonAltNames, `${rel}: homepage Person JSON-LD must include alternateName ["sshihabb007", "sshihab007", ...]`);
      check(hasSearchAction, `${rel}: homepage JSON-LD missing SearchAction`);
      check(hasFaqPage, `${rel}: homepage JSON-LD missing FAQPage`);
      for (const reqQid of REQUIRED_HOMEPAGE_WIKIDATA_QIDS) {
        check(joinedLd.includes(reqQid), `${rel}: homepage JSON-LD missing verified Wikidata QID ${reqQid}`);
      }
    }

    if (isContactPage || isHome) {
      check(
        new RegExp(`action=["']${WEB3FORMS_ENDPOINT.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`, 'i').test(raw),
        `${rel}: contact form missing action="${WEB3FORMS_ENDPOINT}"`,
      );
      check(
        new RegExp(`data-endpoint=["']${WEB3FORMS_ENDPOINT.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`, 'i').test(raw),
        `${rel}: contact form missing data-endpoint="${WEB3FORMS_ENDPOINT}"`,
      );
      check(
        new RegExp(`name=["']access_key["'][^>]*value=["']${WEB3FORMS_KEY}["']`, 'i').test(raw),
        `${rel}: contact form missing hidden Web3Forms access_key input`,
      );
      check(
        /name=["']from_name["'][^>]*value=["']Mehedi Hasan Shihab Portfolio["']/i.test(raw),
        `${rel}: contact form missing hidden from_name input`,
      );
    }

    if (isContactPage || isToolsHub || isToolPage) {
      check(hasFaqPage, `${rel}: JSON-LD missing FAQPage`);
    }
  }

  check(
    canonicalsFound.size === sitemapUrls.length,
    `Canonical count (${canonicalsFound.size}) does not match sitemap URL count (${sitemapUrls.length})`,
  );
}

function main() {
  const profile = detectBranchProfile();
  console.log(
    `[verify-site] root="${path.basename(ROOT)}" branch="${profile.gitBranch || 'unknown'}" profile="${profile.isNwan ? 'nwan' : 'v5'}" mode="${INFRA_ONLY ? 'infra-only' : 'full'}"`,
  );

  verifyBranchAndInvariants(profile);
  const { sitemapUrls } = verifyRobotsSitemapLlmsIndexNowCiDocs(profile);

  if (INFRA_ONLY) {
    const infraFiles = [
      'robots.txt',
      'sitemap.xml',
      'llms.txt',
      'llms-full.txt',
      '.github/workflows/static.yml',
      'scripts/build-static.mjs',
      'docs/ARCHITECTURE.md',
      'docs/SEO-GEO-IMPROVEMENTS.md',
      'docs/BRANCH-MIGRATION-PLAYBOOK.md',
      'docs/PROJECTS-CHANGELOG.md',
    ]
      .filter((rel) => fs.existsSync(path.join(ROOT, rel)))
      .map((rel) => ({ abs: path.join(ROOT, rel), rel }));
    verifyOpsecAndSecrets(infraFiles);
  } else {
    const allTextFiles = walkTextFiles(ROOT);
    verifyOpsecAndSecrets(allTextFiles);
    verifyPreservedUiSecurityAndAdditiveCss(profile);
    verifyManifestsAndIcons();
    verifyHtmlPages(profile, sitemapUrls);
  }

  for (const w of warnings) {
    console.warn(`  WARN: ${w}`);
  }

  if (failures.length > 0) {
    console.error(`\n[verify-site] FAILED with ${failures.length} error(s) (${passedChecks} checks passed):`);
    for (const err of failures) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(`[verify-site] PASSED (${passedChecks} checks passed, 0 errors, ${warnings.length} warning(s)).`);
}

main();
