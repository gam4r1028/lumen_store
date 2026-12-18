#!/usr/bin/env node
/**
 * Генератор статических ассетов каталога «Слой».
 * Запуск: node scripts/generate-assets.mjs
 *
 * Что создаёт:
 *  - public/apps/icons/*.svg + PNG 180×180 (для .mobileconfig)
 *  - public/apps/shots/*-1..3.svg — иллюстративные скриншоты для галереи
 *  - public/favicon.svg, public/icons/icon-192.png, icon-512.png,
 *    icon-maskable-512.png, apple-touch-icon.png
 *
 * Иконки приложений используют монохромные глифы Simple Icons (CC0),
 * размещённые на собственных фирменных подложках каталога.
 */
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const ICONS_DIR = path.join(PUBLIC, 'apps', 'icons');
const SHOTS_DIR = path.join(PUBLIC, 'apps', 'shots');
const BRAND_DIR = path.join(PUBLIC, 'icons');

const apps = JSON.parse(await readFile(path.join(ROOT, 'src', 'data', 'apps.json'), 'utf8'));

// ---------------------------------------------------------------------------
// Утилиты
// ---------------------------------------------------------------------------
const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function rgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

function mix(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const channel = (x, y) => Math.round(x + (y - x) * t).toString(16).padStart(2, '0');
  return `#${channel(a.r, b.r)}${channel(a.g, b.g)}${channel(a.b, b.b)}`;
}

function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastText(hex) {
  return luminance(hex) > 0.46 ? '#0C0D10' : '#FFFFFF';
}

function truncate(text, maxChars) {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`;
}

function wrapText(text, maxChars, maxLines = 2) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  if (lines.length === maxLines) {
    const consumed = lines.join(' ').length;
    if (consumed < String(text).replace(/\s+/g, ' ').trim().length) {
      const last = lines[maxLines - 1];
      lines[maxLines - 1] = `${last.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`;
    }
  }
  return lines;
}

function fitLines(text, maxChars, maxLines = 2) {
  return wrapText(text, maxChars, maxLines);
}

// ---------------------------------------------------------------------------
// Иконки приложений
// ---------------------------------------------------------------------------
const SIMPLE_ICONS = {
  claude: { slug: 'claude', bg: '#D97757', fg: '#FFF9F5' },
  perplexity: { slug: 'perplexity', bg: '#E8F7F8', fg: '#0A7C89' },
  notion: { slug: 'notion', bg: '#FFFFFF', fg: '#111111' },
  figma: { slug: 'figma', bg: '#A259FF', fg: '#FFFFFF' },
  excalidraw: { slug: 'excalidraw', bg: '#6965DB', fg: '#FFFFFF' },
  photopea: { slug: 'photopea', bg: '#18A497', fg: '#FFFFFF' },
  'proton-mail': { slug: 'proton', bg: '#6D4AFF', fg: '#FFFFFF' },
  todoist: { slug: 'todoist', bg: '#E44332', fg: '#FFFFFF' },
  miro: { slug: 'miro', bg: '#FFD02F', fg: '#050038' },
  wise: { slug: 'wise', bg: '#9FE870', fg: '#163300' },
  revolut: { slug: 'revolut', bg: '#0B0B0F', fg: '#FFFFFF' },
  telegram: { slug: 'telegram', bg: '#2AABEE', fg: '#FFFFFF' },
  spotify: { slug: 'spotify', bg: '#1DB954', fg: '#08130C' },
  trivago: { slug: 'trivago', bg: '#E30613', fg: '#FFFFFF' },
  aliexpress: { slug: 'aliexpress', bg: '#FF4747', fg: '#FFFFFF' },
  duolingo: { slug: 'duolingo', bg: '#58CC02', fg: '#FFFFFF' },
  strava: { slug: 'strava', bg: '#FC4C02', fg: '#FFFFFF' },
};

const CUSTOM_ICONS = {
  squoosh: {
    bg: '#FF6F61',
    fg: '#FFFFFF',
    markup: `
      <rect x="62" y="66" width="132" height="124" rx="28" fill="none" stroke="#FFFFFF" stroke-width="14"/>
      <circle cx="102" cy="104" r="13" fill="#FFFFFF"/>
      <path d="M74 166l34-36a12 12 0 0 1 17 0l22 22 14-14a12 12 0 0 1 17 0l16 16" fill="none" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M36 110l14-12m-14 12l14 12M220 146l-14-12m14 12l-14 12" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>
    `,
  },
  pairdrop: {
    bg: '#0A84FF',
    fg: '#FFFFFF',
    markup: `
      <circle cx="76" cy="128" r="24" fill="#FFFFFF"/>
      <circle cx="180" cy="128" r="24" fill="#FFFFFF"/>
      <path d="M100 128c18-34 38-34 56 0" fill="none" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round"/>
      <path d="M156 128c-18 34-38 34-56 0" fill="none" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" opacity=".55"/>
      <circle cx="128" cy="128" r="9" fill="#0A84FF"/>
    `,
  },
  '2048': {
    bg: '#FAF8EF',
    fg: '#776E65',
    markup: `
      <rect x="36" y="36" width="84" height="84" rx="22" fill="#EEE4DA"/>
      <rect x="136" y="36" width="84" height="84" rx="22" fill="#EDE0C8"/>
      <rect x="36" y="136" width="84" height="84" rx="22" fill="#F2B179"/>
      <rect x="136" y="136" width="84" height="84" rx="22" fill="#F59563"/>
      <g font-family="Arial, Helvetica, sans-serif" font-weight="800" text-anchor="middle">
        <text x="78" y="96" font-size="50" fill="#776E65">2</text>
        <text x="178" y="96" font-size="50" fill="#776E65">0</text>
        <text x="78" y="196" font-size="50" fill="#F9F6F2">4</text>
        <text x="178" y="196" font-size="50" fill="#F9F6F2">8</text>
      </g>
    `,
  },
};

async function fetchSimpleIcon(slug) {
  const url = `https://cdn.simpleicons.org/${slug}`;
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const svg = await response.text();
      const inner = svg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i)?.[1];
      if (!inner) throw new Error('Пустой SVG');
      return inner.replace(/<title>[\s\S]*?<\/title>/gi, '').replace(/\sfill="[^"]*"/g, '');
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
    }
  }
  throw new Error(`Не удалось загрузить иконку ${slug}: ${lastError?.message}`);
}

function buildAppIconSvg(id, config) {
  const isLight = luminance(config.bg) > 0.72;
  const border = isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.12)';
  let inner;
  if (config.markup) {
    inner = `<g>${config.markup}</g>`;
  } else {
    inner = `<g transform="translate(64 64) scale(5.3333)" fill="${config.fg}">${config.markup}</g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  <rect x="1" y="1" width="254" height="254" rx="58" fill="${config.bg}"/>
  ${inner}
  <rect x="1.5" y="1.5" width="253" height="253" rx="57.5" fill="none" stroke="${border}" stroke-width="1.5"/>
</svg>`;
}

function buildSimpleIconSvg(config) {
  const isLight = luminance(config.bg) > 0.72;
  const border = isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.12)';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  <rect x="1" y="1" width="254" height="254" rx="58" fill="${config.bg}"/>
  <g transform="translate(64 64) scale(5.3333)" fill="${config.fg}">${config.markup}</g>
  <rect x="1.5" y="1.5" width="253" height="253" rx="57.5" fill="none" stroke="${border}" stroke-width="1.5"/>
</svg>`;
}

function buildCustomIconSvg(config) {
  const isLight = luminance(config.bg) > 0.72;
  const border = isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.12)';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  <rect x="1" y="1" width="254" height="254" rx="58" fill="${config.bg}"/>
  <g>${config.markup}</g>
  <rect x="1.5" y="1.5" width="253" height="253" rx="57.5" fill="none" stroke="${border}" stroke-width="1.5"/>
</svg>`;
}

// ---------------------------------------------------------------------------
// Бренд каталога «Слой»
// ---------------------------------------------------------------------------
function brandMark(scale, offset, { mono } = {}) {
  const top = mono ?? '#F5F5F7';
  const middle = mono ?? '#0A84FF';
  const bottom = mono ?? '#FFB340';
  return `<g transform="translate(${offset} ${offset}) scale(${scale})">
    <path d="M16 4.6 4.2 11 16 17.4 27.8 11 16 4.6Z" fill="${top}"/>
    <path d="M4.2 15.9 16 22.3l11.8-6.4" fill="none" stroke="${middle}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M4.2 20.7 16 27.1l11.8-6.4" fill="none" stroke="${bottom}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;
}

function buildBrandSvg({ maskable = false, rounded = false } = {}) {
  const scale = maskable ? 8.2 : 10.4;
  const offset = (512 - 32 * scale) / 2;
  const radius = rounded ? ' rx="112"' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512"${radius} fill="#090A0D"/>
  <circle cx="256" cy="246" r="${maskable ? 236 : 214}" fill="#10131A"/>
  <circle cx="256" cy="246" r="${maskable ? 236 : 214}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="2"/>
  ${brandMark(scale, offset)}
</svg>`;
}

// ---------------------------------------------------------------------------
// Иллюстративные скриншоты
// ---------------------------------------------------------------------------
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

function statusBar(color = '#F5F5F7') {
  return `
  <g fill="${color}">
    <text x="28" y="36" font-family="${FONT}" font-size="14" font-weight="700">9:41</text>
    <g transform="translate(297 24)" fill="${color}">
      <rect x="0" y="7" width="3" height="5" rx="1"/>
      <rect x="5" y="5" width="3" height="7" rx="1"/>
      <rect x="10" y="2.5" width="3" height="9.5" rx="1"/>
      <rect x="15" y="0" width="3" height="12" rx="1"/>
    </g>
    <g transform="translate(326 24)" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round">
      <path d="M0.8 4.4a10.6 10.6 0 0 1 15.4 0"/>
      <path d="M3.6 7.4a6.8 6.8 0 0 1 9.8 0"/>
      <circle cx="8.5" cy="10.8" r="1.4" fill="${color}" stroke="none"/>
    </g>
    <g transform="translate(352 24)">
      <rect x="0" y="0.5" width="25" height="12" rx="3.8" fill="none" stroke="${color}" stroke-width="1.3" opacity=".5"/>
      <rect x="2" y="2.5" width="18" height="8" rx="2" fill="${color}"/>
      <rect x="26.5" y="4" width="2" height="5" rx="1" fill="${color}" opacity=".5"/>
    </g>
  </g>`;
}

function homeIndicator(color = '#F5F5F7') {
  return `<rect x="128" y="825" width="134" height="5" rx="2.5" fill="${color}" opacity=".86"/>`;
}

function dock(accent, activeIndex = 0) {
  const icons = [
    '<path d="M10 3.5 3.5 8l6.5 4.5L16.5 8 10 3.5Z" fill="currentColor"/>',
    '<rect x="4" y="4" width="5.5" height="5.5" rx="1.8" fill="currentColor"/><rect x="10.5" y="4" width="5.5" height="5.5" rx="1.8" fill="currentColor" opacity=".55"/><rect x="4" y="10.5" width="5.5" height="5.5" rx="1.8" fill="currentColor" opacity=".55"/><rect x="10.5" y="10.5" width="5.5" height="5.5" rx="1.8" fill="currentColor" opacity=".3"/>',
    '<circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15 15l3 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    '<path d="M10 16.5S4 12.9 4 8.4A3.4 3.4 0 0 1 10 6a3.4 3.4 0 0 1 6 2.4c0 4.5-6 8.1-6 8.1Z" fill="currentColor"/>',
  ];
  return `<g transform="translate(20 764)">
    <rect width="350" height="54" rx="27" fill="#15171C" stroke="rgba(255,255,255,0.07)"/>
    ${[0, 1, 2, 3]
      .map((i) => {
        const x = 66 + i * 73;
        const active = i === activeIndex;
        return `<g transform="translate(${x} ${active ? 10 : 14})" fill="${active ? accent : '#6F7684'}">
          ${active ? '<rect x="-10" y="-2" width="40" height="34" rx="17" fill="' + rgba(accent, 0.16) + '"/>' : ''}
          <g transform="translate(0 0)">${icons[i].replace('10.5', '10.5')}</g>
        </g>`;
      })
      .join('')}
  </g>`;
}

function iconImage(iconSvg, x, y, size) {
  const data = Buffer.from(iconSvg, 'utf8').toString('base64');
  return `<image x="${x}" y="${y}" width="${size}" height="${size}" href="data:image/svg+xml;base64,${data}"/>`;
}

function textLines(lines, x, y, lineHeight, attrs = '') {
  return lines
    .map((line, index) => `<text x="${x}" y="${y + index * lineHeight}" ${attrs}>${esc(line)}</text>`)
    .join('');
}

function featureAt(app, index) {
  return app.features[index] ?? { title: 'Возможности', text: app.tagline };
}

function shotHome(app, iconSvg) {
  const accent = app.accent;
  const onAccent = contrastText(accent);
  const f0 = featureAt(app, 0);
  const titleLines = fitLines(f0.title, 20, 2);
  const tagline = truncate(app.tagline, 34);
  const rows = [featureAt(app, 1), featureAt(app, 2), featureAt(app, 3)];
  const dots = rgba(onAccent, 0.16);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 844" width="390" height="844">
  <defs>
    <clipPath id="heroClip"><rect x="0" y="0" width="350" height="198" rx="30"/></clipPath>
  </defs>
  <rect width="390" height="844" fill="#0A0B0E"/>
  ${statusBar()}
  <text x="22" y="90" font-family="${FONT}" font-size="10" font-weight="700" letter-spacing="1.4" fill="${accent}">ПРИЛОЖЕНИЕ</text>
  ${iconImage(iconSvg, 22, 102, 54)}
  <text x="90" y="126" font-family="${FONT}" font-size="25" font-weight="760" letter-spacing="-0.6" fill="#F5F5F7">${esc(truncate(app.name, 16))}</text>
  <text x="90" y="148" font-family="${FONT}" font-size="12.5" font-weight="500" fill="#969CA8">${esc(tagline)}</text>
  <g transform="translate(314 104)">
    <rect width="54" height="28" rx="14" fill="${rgba(accent, 0.16)}"/>
    <text x="27" y="18.5" text-anchor="middle" font-family="${FONT}" font-size="10.5" font-weight="750" letter-spacing="0.4" fill="${accent}">PWA</text>
  </g>

  <g transform="translate(20 182)">
    <rect width="350" height="198" rx="30" fill="${accent}"/>
    <g clip-path="url(#heroClip)">
      <circle cx="303" cy="28" r="64" fill="${dots}"/>
      <circle cx="303" cy="28" r="94" fill="none" stroke="${rgba(onAccent, 0.14)}" stroke-width="1.5"/>
      <circle cx="322" cy="140" r="38" fill="${rgba(onAccent, 0.1)}"/>
    </g>
    <rect x="22" y="22" width="148" height="26" rx="13" fill="${rgba(onAccent, 0.14)}"/>
    <text x="36" y="39" font-family="${FONT}" font-size="10" font-weight="750" letter-spacing="1.2" fill="${onAccent}">ВОЗМОЖНОСТЬ</text>
    ${textLines(titleLines, 22, 86, 31, `font-family="${FONT}" font-size="26" font-weight="800" letter-spacing="-0.7" fill="${onAccent}"`)}
    <text x="22" y="145" font-family="${FONT}" font-size="12.5" font-weight="500" fill="${rgba(onAccent, 0.8)}">${esc(truncate(f0.text, 46))}</text>
    <rect x="22" y="158" width="102" height="28" rx="14" fill="${onAccent}"/>
    <text x="73" y="176.5" text-anchor="middle" font-family="${FONT}" font-size="11.5" font-weight="750" fill="${accent === '#FAF8EF' ? '#3A3530' : accent}">Открыть →</text>
  </g>

  <text x="22" y="418" font-family="${FONT}" font-size="20" font-weight="760" letter-spacing="-0.4" fill="#F5F5F7">Сегодня</text>
  <text x="366" y="418" text-anchor="end" font-family="${FONT}" font-size="13" font-weight="650" fill="${accent}">Все</text>

  ${rows
    .map((feature, index) => {
      const y = 438 + index * 82;
      return `<g transform="translate(20 ${y})">
        <rect width="350" height="72" rx="22" fill="#15171C" stroke="rgba(255,255,255,0.055)"/>
        <rect x="14" y="15" width="42" height="42" rx="14" fill="${rgba(accent, 0.18)}"/>
        <circle cx="35" cy="36" r="8" fill="none" stroke="${accent}" stroke-width="3"/>
        <path d="M31 36l3 3 5.5-6" fill="none" stroke="${accent}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="70" y="32" font-family="${FONT}" font-size="14.5" font-weight="680" fill="#F2F3F6">${esc(truncate(feature.title, 30))}</text>
        <text x="70" y="50" font-family="${FONT}" font-size="11.5" font-weight="500" fill="#8C93A0">${esc(truncate(feature.text, 43))}</text>
        <path d="M330 31l5 5-5 5" fill="none" stroke="#5F6674" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </g>`;
    })
    .join('')}

  <g transform="translate(20 700)">
    <rect width="350" height="46" rx="23" fill="#111318"/>
    <circle cx="28" cy="23" r="11" fill="${rgba(accent, 0.2)}"/>
    <path d="M23.5 23.5l3 3 5.5-6.5" fill="none" stroke="${accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="48" y="27.5" font-family="${FONT}" font-size="12" font-weight="600" fill="#C9CDD5">${esc(truncate(app.tags.slice(0, 3).join(' · '), 42))}</text>
  </g>
  ${dock(accent, 0)}
  ${homeIndicator()}
</svg>`;
}

function shotFocus(app, iconSvg) {
  const accent = app.accent;
  const onAccent = contrastText(accent);
  const f0 = featureAt(app, 0);
  const f1 = featureAt(app, 1);
  const f2 = featureAt(app, 2);
  const heading = fitLines(f0.title, 18, 2);
  const sideLines = fitLines(f0.text, 29, 3);
  const bars = [30, 46, 38, 58, 44, 68, 52];
  const tipTitle = fitLines(f1.title, 23, 2);
  const tipText = fitLines(f1.text, 48, 2);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 844" width="390" height="844">
  <defs>
    <clipPath id="tipClip"><rect x="0" y="0" width="350" height="150" rx="28"/></clipPath>
  </defs>
  <rect width="390" height="844" fill="#0A0B0E"/>
  <circle cx="374" cy="30" r="132" fill="${rgba(accent, 0.08)}"/>
  ${statusBar()}
  <g transform="translate(22 62)">
    ${iconImage(iconSvg, 0, 0, 36)}
    <text x="46" y="23" font-family="${FONT}" font-size="15.5" font-weight="700" fill="#F2F3F6">${esc(truncate(app.name, 18))}</text>
    <g transform="translate(312 0)">
      <rect width="36" height="36" rx="18" fill="#15171C" stroke="rgba(255,255,255,0.07)"/>
      <circle cx="12" cy="18" r="1.6" fill="#A4AAB5"/>
      <circle cx="18" cy="18" r="1.6" fill="#A4AAB5"/>
      <circle cx="24" cy="18" r="1.6" fill="#A4AAB5"/>
    </g>
  </g>
  ${textLines(heading, 22, 146, 35, `font-family="${FONT}" font-size="30" font-weight="790" letter-spacing="-0.9" fill="#F5F5F7"`)}
  <text x="22" y="${146 + heading.length * 35 + 2}" font-family="${FONT}" font-size="13" font-weight="500" fill="#8C93A0">${esc(truncate(app.tagline, 48))}</text>

  <g transform="translate(20 244)">
    <rect width="350" height="276" rx="28" fill="#14161B" stroke="rgba(255,255,255,0.06)"/>
    <text x="22" y="36" font-family="${FONT}" font-size="11" font-weight="750" letter-spacing="1.2" fill="#858C99">ОБЗОР</text>
    <text x="328" y="36" text-anchor="end" font-family="${FONT}" font-size="11.5" font-weight="650" fill="${accent}">на этой неделе</text>

    <g transform="translate(34 70)">
      <circle cx="44" cy="44" r="37" fill="none" stroke="#252932" stroke-width="10"/>
      <circle cx="44" cy="44" r="37" fill="none" stroke="${accent}" stroke-width="10" stroke-linecap="round" stroke-dasharray="166 233" transform="rotate(-90 44 44)"/>
      <text x="44" y="49" text-anchor="middle" font-family="${FONT}" font-size="20" font-weight="780" fill="#F5F5F7">71%</text>
    </g>
    <text x="142" y="92" font-family="${FONT}" font-size="15.5" font-weight="700" fill="#F2F3F6">${esc(truncate(f2.title, 23))}</text>
    ${textLines(sideLines, 142, 114, 17, `font-family="${FONT}" font-size="12" font-weight="500" fill="#8C93A0"`)}

    <line x1="22" y1="182" x2="328" y2="182" stroke="rgba(255,255,255,0.07)"/>
    ${bars
      .map((height, index) => {
        const x = 28 + index * 43;
        const active = index === 5;
        return `<rect x="${x}" y="${248 - height}" width="24" height="${height}" rx="9" fill="${active ? accent : rgba(accent, 0.2)}"/>`;
      })
      .join('')}
    <text x="22" y="266" font-family="${FONT}" font-size="10.5" font-weight="600" fill="#6F7684">Пн</text>
    <text x="194" y="266" font-family="${FONT}" font-size="10.5" font-weight="600" fill="#6F7684">Ср</text>
    <text x="314" y="266" font-family="${FONT}" font-size="10.5" font-weight="650" fill="${accent}">Вс</text>
  </g>

  <g transform="translate(20 538)">
    <rect width="350" height="150" rx="28" fill="${accent}"/>
    <g clip-path="url(#tipClip)">
      <circle cx="304" cy="30" r="68" fill="${rgba(onAccent, 0.1)}"/>
      <circle cx="304" cy="30" r="96" fill="none" stroke="${rgba(onAccent, 0.12)}" stroke-width="1.5"/>
    </g>
    <text x="22" y="33" font-family="${FONT}" font-size="10.5" font-weight="760" letter-spacing="1.2" fill="${rgba(onAccent, 0.78)}">СОВЕТ</text>
    ${textLines(tipTitle, 22, 61, 25, `font-family="${FONT}" font-size="20.5" font-weight="790" letter-spacing="-0.5" fill="${onAccent}"`)}
    ${textLines(tipText, 22, 112, 17, `font-family="${FONT}" font-size="12" font-weight="500" fill="${rgba(onAccent, 0.78)}"`)}
    <circle cx="312" cy="114" r="20" fill="${onAccent}"/>
    <path d="M306 114h11m-4.5-4.5 4.5 4.5-4.5 4.5" fill="none" stroke="${accent}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
  </g>

  <g transform="translate(20 704)">
    <rect width="350" height="44" rx="22" fill="#111318"/>
    <circle cx="27" cy="22" r="10" fill="${rgba(accent, 0.2)}"/>
    <path d="M22.5 22.5l3 3 5.5-6.5" fill="none" stroke="${accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="46" y="26.5" font-family="${FONT}" font-size="12" font-weight="600" fill="#C9CDD5">${esc(truncate(featureAt(app, 4).title, 39))}</text>
  </g>
  ${dock(accent, 1)}
  ${homeIndicator()}
</svg>`;
}

function shotCollection(app, iconSvg) {
  const accent = app.accent;
  const onAccent = contrastText(accent);
  const cards = [featureAt(app, 0), featureAt(app, 1), featureAt(app, 2), featureAt(app, 3)];

  // Чипы тегов с переносом по строкам
  const chips = [];
  let line = 0;
  let x = 0;
  for (const tag of app.tags.slice(0, 6)) {
    const width = Math.min(146, 26 + tag.length * 6.4);
    if (x + width > 350) {
      line += 1;
      x = 0;
    }
    if (line > 1) break;
    chips.push({ tag, x, y: line * 40, width });
    x += width + 8;
  }

  const cardPositions = [
    { x: 0, y: 0 },
    { x: 181, y: 0 },
    { x: 0, y: 142 },
    { x: 181, y: 142 },
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 844" width="390" height="844">
  <defs>
    ${cardPositions.map((_, index) => `<clipPath id="colClip${index}"><rect x="0" y="0" width="169" height="128" rx="24"/></clipPath>`).join('')}
    <clipPath id="quickClip"><rect x="0" y="0" width="350" height="142" rx="28"/></clipPath>
  </defs>
  <rect width="390" height="844" fill="#0A0B0E"/>
  ${statusBar()}
  <g transform="translate(22 78)">
    ${iconImage(iconSvg, 0, 0, 44)}
    <text x="54" y="20" font-family="${FONT}" font-size="13" font-weight="700" letter-spacing="0.2" fill="${accent}">${esc(truncate(app.developer, 28))}</text>
    <text x="54" y="39" font-family="${FONT}" font-size="11.5" font-weight="500" fill="#7E8592">${esc(truncate(app.tagline, 36))}</text>
  </g>
  <text x="22" y="158" font-family="${FONT}" font-size="30" font-weight="790" letter-spacing="-0.9" fill="#F5F5F7">Коллекция</text>
  <text x="22" y="182" font-family="${FONT}" font-size="13" font-weight="500" fill="#8C93A0">${esc(truncate(`Возможности ${app.name}`, 46))}</text>

  ${cards
    .map((feature, index) => {
      const pos = cardPositions[index];
      const highlight = index === 0;
      const bg = highlight ? accent : '#15171C';
      const ink = highlight ? onAccent : '#F2F3F6';
      const sub = highlight ? rgba(onAccent, 0.72) : '#8C93A0';
      const tile = highlight ? rgba(onAccent, 0.16) : rgba(accent, 0.18);
      const tileInk = highlight ? onAccent : accent;
      const title = fitLines(feature.title, 19, 2);
      return `<g transform="translate(${20 + pos.x} ${202 + pos.y})">
        <rect width="169" height="128" rx="24" fill="${bg}" ${highlight ? '' : 'stroke="rgba(255,255,255,0.06)"'}/>
        ${highlight ? `<g clip-path="url(#colClip${index})"><circle cx="139" cy="20" r="46" fill="${rgba(onAccent, 0.1)}"/></g>` : ''}
        <rect x="16" y="16" width="34" height="34" rx="11" fill="${tile}"/>
        <path d="M25 33.5l4 4 8-9" fill="none" stroke="${tileInk}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        ${textLines(title, 16, 73, 17, `font-family="${FONT}" font-size="13.5" font-weight="720" letter-spacing="-0.2" fill="${ink}"`)}
        <text x="16" y="109" font-family="${FONT}" font-size="10.5" font-weight="500" fill="${sub}">${esc(truncate(feature.text, 23))}</text>
      </g>`;
    })
    .join('')}

  <text x="22" y="498" font-family="${FONT}" font-size="19" font-weight="760" letter-spacing="-0.3" fill="#F5F5F7">Теги</text>
  ${chips
    .map(
      (chip) => `<g transform="translate(${22 + chip.x} ${514 + chip.y})">
        <rect width="${chip.width}" height="32" rx="16" fill="#15171C" stroke="rgba(255,255,255,0.07)"/>
        <text x="${chip.width / 2}" y="20.5" text-anchor="middle" font-family="${FONT}" font-size="11.5" font-weight="600" fill="#CDD1D9">${esc(chip.tag)}</text>
      </g>`,
    )
    .join('')}

  <g transform="translate(20 606)">
    <rect width="350" height="142" rx="28" fill="#14161B" stroke="rgba(255,255,255,0.06)"/>
    <g clip-path="url(#quickClip)">
      <circle cx="309" cy="34" r="72" fill="${rgba(accent, 0.08)}"/>
    </g>
    <text x="22" y="32" font-family="${FONT}" font-size="10.5" font-weight="760" letter-spacing="1.2" fill="${accent}">БЫСТРЫЙ СТАРТ</text>
    ${textLines(fitLines(featureAt(app, 4).title, 25, 1), 22, 64, 24, `font-family="${FONT}" font-size="20" font-weight="780" letter-spacing="-0.4" fill="#F5F5F7"`)}
    ${textLines(fitLines(featureAt(app, 4).text, 47, 2), 22, 88, 17, `font-family="${FONT}" font-size="12" font-weight="500" fill="#8C93A0"`)}
    <rect x="22" y="118" width="118" height="24" rx="12" fill="${accent}"/>
    <text x="81" y="134.5" text-anchor="middle" font-family="${FONT}" font-size="11" font-weight="750" fill="${onAccent}">Продолжить →</text>
  </g>
  ${dock(accent, 2)}
  ${homeIndicator()}
</svg>`;
}

// ---------------------------------------------------------------------------
// Сборка
// ---------------------------------------------------------------------------
async function main() {
  await rm(ICONS_DIR, { recursive: true, force: true });
  await rm(SHOTS_DIR, { recursive: true, force: true });
  await mkdir(ICONS_DIR, { recursive: true });
  await mkdir(SHOTS_DIR, { recursive: true });
  await mkdir(BRAND_DIR, { recursive: true });

  const simpleIds = Object.keys(SIMPLE_ICONS).filter((id) => apps.some((app) => app.id === id));
  const fetchedEntries = await Promise.all(
    simpleIds.map(async (id) => [id, await fetchSimpleIcon(SIMPLE_ICONS[id].slug)]),
  );
  const glyphs = Object.fromEntries(fetchedEntries);

  const iconSvgs = {};
  for (const app of apps) {
    let svg;
    if (CUSTOM_ICONS[app.id]) {
      svg = buildCustomIconSvg(CUSTOM_ICONS[app.id]);
    } else if (SIMPLE_ICONS[app.id]) {
      svg = buildSimpleIconSvg({ ...SIMPLE_ICONS[app.id], markup: glyphs[app.id] });
    } else {
      throw new Error(`Нет описания иконки для ${app.id}`);
    }
    iconSvgs[app.id] = svg;
    await writeFile(path.join(ICONS_DIR, `${app.id}.svg`), svg, 'utf8');
  }

  // PNG-версии иконок приложений (для встраивания в .mobileconfig)
  for (const app of apps) {
    const svgPath = path.join(ICONS_DIR, `${app.id}.svg`);
    const pngPath = path.join(ICONS_DIR, `${app.id}.png`);
    execFileSync('rsvg-convert', ['-w', '180', '-h', '180', '-o', pngPath, svgPath]);
  }

  // Скриншоты
  for (const app of apps) {
    const shots = [shotHome(app, iconSvgs[app.id]), shotFocus(app, iconSvgs[app.id]), shotCollection(app, iconSvgs[app.id])];
    for (let i = 0; i < shots.length; i += 1) {
      await writeFile(path.join(SHOTS_DIR, `${app.id}-${i + 1}.svg`), shots[i], 'utf8');
    }
  }

  // Бренд-иконки
  const favicon = buildBrandSvg({ rounded: true });
  await writeFile(path.join(PUBLIC, 'favicon.svg'), favicon, 'utf8');
  await writeFile(path.join(BRAND_DIR, 'brand-source.svg'), buildBrandSvg(), 'utf8');
  await writeFile(path.join(BRAND_DIR, 'brand-maskable-source.svg'), buildBrandSvg({ maskable: true }), 'utf8');

  const render = (source, size, target) =>
    execFileSync('rsvg-convert', ['-w', String(size), '-h', String(size), '-o', target, source]);

  render(path.join(BRAND_DIR, 'brand-source.svg'), 192, path.join(BRAND_DIR, 'icon-192.png'));
  render(path.join(BRAND_DIR, 'brand-source.svg'), 512, path.join(BRAND_DIR, 'icon-512.png'));
  render(path.join(BRAND_DIR, 'brand-maskable-source.svg'), 512, path.join(BRAND_DIR, 'icon-maskable-512.png'));
  render(path.join(BRAND_DIR, 'brand-source.svg'), 180, path.join(BRAND_DIR, 'apple-touch-icon.png'));
  await rm(path.join(BRAND_DIR, 'brand-source.svg'));
  await rm(path.join(BRAND_DIR, 'brand-maskable-source.svg'));

  console.log(`Готово: ${apps.length} иконок (SVG + PNG), ${apps.length * 3} скриншотов, 4 бренд-иконки.`);
}

await main();
