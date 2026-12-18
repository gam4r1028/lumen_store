#!/usr/bin/env node
/**
 * Проверка целостности данных и статических ассетов каталога «Слой».
 * Запуск: node scripts/check-data.mjs (или npm run check:data)
 *
 * Если рядом есть папка dist (результат сборки), дополнительно проверяются
 * относительные пути, манифест и наличие всех ассетов в сборке.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');
const DIST = path.join(ROOT, 'dist');

const errors = [];
const passed = [];
const fail = (message) => errors.push(message);

function check(condition, message) {
  if (condition) {
    passed.push(message);
  } else {
    fail(message);
  }
  return Boolean(condition);
}

const isHex = (value) => typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value);
const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;
const isIsoDate = (value) =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(new Date(`${value}T12:00:00`).getTime());
const isHttpsUrl = (value) => {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
};

const read = (file) => readFileSync(file, 'utf8');

// ---------------------------------------------------------------------------
// Данные
// ---------------------------------------------------------------------------
const apps = JSON.parse(read(path.join(ROOT, 'src/data/apps.json')));
const categoriesSrc = read(path.join(ROOT, 'src/data/categories.ts'));
const editorialsSrc = read(path.join(ROOT, 'src/data/editorials.ts'));

const categorySlugs = [...categoriesSrc.matchAll(/slug:\s*'([^']+)'/g)].map((match) => match[1]);
const categoryIcons = [...categoriesSrc.matchAll(/icon:\s*'([^']+)'/g)].map((match) => match[1]);
const editorialIds = [...editorialsSrc.matchAll(/\bid:\s*'([^']+)'/g)].map((match) => match[1]);

check(Array.isArray(apps), 'apps.json — массив приложений');
check(
  apps.length >= 15 && apps.length <= 20,
  `В каталоге 15–20 приложений (сейчас ${apps.length})`,
);
check(new Set(apps.map((app) => app.id)).size === apps.length, 'ID приложений уникальны');
check(new Set(categorySlugs).size === categorySlugs.length, 'Slug категорий уникальны');
check(categorySlugs.length === 12, `Категорий 12 (сейчас ${categorySlugs.length})`);
check(categoryIcons.length === categorySlugs.length, 'У каждой категории есть иконка');

const allowedBadges = ['Выбор редакции', 'Новое', 'Популярное', 'Нишевый фаворит'];
const expectedMethods = ['guide', 'ios-profile', 'original-pwa', 'standard-pwa'];
const allowedDisplays = ['standalone', 'fullscreen', 'minimal-ui', 'browser'];
const publicFile = (relativePath) => path.join(PUBLIC, relativePath);

const categoryUsage = new Map(categorySlugs.map((slug) => [slug, 0]));

for (const app of apps) {
  const id = app.id ?? '(без id)';
  const at = (label) => `${id}: ${label}`;

  if (!check(/^[a-z0-9][a-z0-9-]*$/.test(app.id ?? ''), at('id в нижнем регистре без пробелов'))) continue;

  for (const field of ['name', 'tagline', 'developer', 'price', 'ageRating']) {
    check(isNonEmptyString(app[field]), at(`${field} заполнен`));
  }

  check(categorySlugs.includes(app.category), at(`категория «${app.category}» существует`));
  if (categoryUsage.has(app.category)) categoryUsage.set(app.category, categoryUsage.get(app.category) + 1);

  check(isHex(app.accent), at('accent — hex-цвет'));
  check(typeof app.rating === 'number' && app.rating > 0 && app.rating <= 5, at('рейтинг в диапазоне 0–5'));
  check(typeof app.reviews === 'number' && app.reviews > 0, at('число отзывов положительное'));
  check(typeof app.popularity === 'number' && app.popularity >= 0 && app.popularity <= 100, at('popularity в диапазоне 0–100'));
  check(isIsoDate(app.addedAt), at('addedAt — дата YYYY-MM-DD'));
  check(isIsoDate(app.updatedAt), at('updatedAt — дата YYYY-MM-DD'));
  check(app.addedAt <= app.updatedAt, at('updatedAt не раньше addedAt'));
  check(app.badge === undefined || allowedBadges.includes(app.badge), at('badge из допустимых значений'));

  check(
    Array.isArray(app.tags) && app.tags.length >= 3 && app.tags.every(isNonEmptyString),
    at('не меньше трёх тегов'),
  );
  check(
    Array.isArray(app.description) && app.description.length >= 2 && app.description.every((p) => typeof p === 'string' && p.length > 40),
    at('описание из двух и более абзацев'),
  );
  check(
    Array.isArray(app.features) && app.features.length >= 4 && app.features.every((f) => isNonEmptyString(f.title) && isNonEmptyString(f.text)),
    at('не меньше четырёх возможностей с описанием'),
  );
  check(
    Array.isArray(app.platforms) &&
      app.platforms.length === 3 &&
      ['ios', 'android', 'desktop'].every((p) => app.platforms.includes(p)),
    at('платформы: ios, android, desktop'),
  );
  check(Array.isArray(app.languages) && app.languages.length >= 3, at('не меньше трёх языков'));

  check(app.icon === `apps/icons/${app.id}.svg`, at('путь иконки соответствует id'));
  check(existsSync(publicFile(app.icon)), at(`файл public/${app.icon} существует`));
  check(existsSync(publicFile(`apps/icons/${app.id}.png`)), at(`PNG-иконка public/apps/icons/${app.id}.png существует`));

  check(
    Array.isArray(app.screenshots) &&
      app.screenshots.length === 3 &&
      app.screenshots.every((shot) => isNonEmptyString(shot.alt) && existsSync(publicFile(shot.src))),
    at('три скриншота с alt и существующими файлами'),
  );

  check(isHttpsUrl(app.originalUrl), at('originalUrl — HTTPS-адрес'));

  if (check(app.pwa && typeof app.pwa === 'object', at('блок pwa заполнен'))) {
    check(app.pwa.https === true, at('pwa.https = true'));
    check(app.pwa.manifest === true, at('pwa.manifest = true'));
    check(app.pwa.serviceWorker === true, at('pwa.serviceWorker = true'));
    check(isHttpsUrl(app.pwa.startUrl), at('pwa.startUrl — HTTPS-адрес'));
    check(isHttpsUrl(app.pwa.scope), at('pwa.scope — HTTPS-адрес'));
    check(allowedDisplays.includes(app.pwa.display), at('pwa.display из допустимых значений'));
    check(isHex(app.pwa.themeColor), at('pwa.themeColor — hex-цвет'));
  }

  check(
    app.compatibility &&
      ['ios', 'android', 'desktop'].every((key) => isNonEmptyString(app.compatibility[key])),
    at('совместимость описана для iOS, Android и компьютера'),
  );

  if (check(Array.isArray(app.installationMethods), at('installationMethods — массив'))) {
    const types = app.installationMethods.map((method) => method.type);
    check(
      types.length === 4 && expectedMethods.every((type) => types.includes(type)) && new Set(types).size === 4,
      at('все 4 способа установки заявлены без дублей'),
    );
    check(
      app.installationMethods.every(
        (method) =>
          isNonEmptyString(method.label) &&
          isNonEmptyString(method.description) &&
          method.description.length >= 20,
      ),
      at('у способов установки есть название и осмысленное описание'),
    );
  }

  for (const shotIndex of [1, 2, 3]) {
    check(
      existsSync(publicFile(`apps/shots/${app.id}-${shotIndex}.svg`)),
      at(`скриншот apps/shots/${app.id}-${shotIndex}.svg существует`),
    );
  }
}

for (const [slug, count] of categoryUsage) {
  check(count > 0, `В категории «${slug}» есть хотя бы одно приложение`);
}

// ---------------------------------------------------------------------------
// Редакционные подборки
// ---------------------------------------------------------------------------
check(new Set(editorialIds).size === editorialIds.length, 'ID подборок уникальны');
check(/kind:\s*'hero'/.test(editorialsSrc), 'Есть главный редакционный баннер (kind: hero)');
const editorialAppIds = [...editorialsSrc.matchAll(/appIds:\s*\[([^\]]+)\]/g)].flatMap((match) =>
  [...match[1].matchAll(/'([^']+)'/g)].map((idMatch) => idMatch[1]),
);
const appIds = new Set(apps.map((app) => app.id));
check(editorialAppIds.length > 0 && editorialAppIds.every((id) => appIds.has(id)), 'Все appIds подборок есть в каталоге');
const editorialCategorySlugs = [...editorialsSrc.matchAll(/categorySlug:\s*'([^']+)'/g)].map((m) => m[1]);
check(
  editorialCategorySlugs.length > 0 && editorialCategorySlugs.every((slug) => categorySlugs.includes(slug)),
  'Категории подборок существуют',
);

// ---------------------------------------------------------------------------
// PWA-обвязка и статика
// ---------------------------------------------------------------------------
const manifestPath = path.join(PUBLIC, 'manifest.webmanifest');
let manifest = null;
try {
  manifest = JSON.parse(read(manifestPath));
} catch (error) {
  fail(`manifest.webmanifest не парсится: ${error.message}`);
}

if (manifest) {
  check(isNonEmptyString(manifest.name) && isNonEmptyString(manifest.short_name), 'manifest: name и short_name');
  check(manifest.display === 'standalone', 'manifest: display = standalone');
  check(manifest.start_url === './' && manifest.scope === './', 'manifest: относительные start_url и scope');
  check(isHex(manifest.theme_color) && isHex(manifest.background_color), 'manifest: theme_color и background_color');
  const icons = Array.isArray(manifest.icons) ? manifest.icons : [];
  check(icons.some((icon) => icon.sizes === '192x192' && existsSync(publicFile(icon.src))), 'manifest: иконка 192×192 существует');
  check(icons.some((icon) => icon.sizes === '512x512' && icon.purpose === 'any' && existsSync(publicFile(icon.src))), 'manifest: иконка 512×512 существует');
  check(
    icons.some((icon) => icon.purpose === 'maskable' && existsSync(publicFile(icon.src))),
    'manifest: maskable-иконка существует',
  );
  for (const shortcut of manifest.shortcuts ?? []) {
    check(isNonEmptyString(shortcut.url) && shortcut.url.startsWith('./#/'), `manifest: shortcut ${shortcut.name} ведёт на hash-маршрут`);
  }
}

for (const relative of [
  'favicon.svg',
  'sw.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
]) {
  check(existsSync(publicFile(relative)), `public/${relative} существует`);
}

const swSource = read(path.join(PUBLIC, 'sw.js'));
try {
  new Function(swSource);
  passed.push('sw.js синтаксически корректен');
} catch (error) {
  fail(`sw.js содержит синтаксическую ошибку: ${error.message}`);
}
check(swSource.includes("addEventListener('fetch'") || swSource.includes('addEventListener("fetch"'), 'sw.js перехватывает fetch');
check(swSource.includes('CORE_CACHE') && swSource.includes('RUNTIME_CACHE'), 'sw.js использует ядро и runtime-кэш');

// ---------------------------------------------------------------------------
// Проверка собранного dist (если он есть)
// ---------------------------------------------------------------------------
if (existsSync(DIST)) {
  const distIndexPath = path.join(DIST, 'index.html');
  if (check(existsSync(distIndexPath), 'dist/index.html существует')) {
    const html = read(distIndexPath);
    check(html.includes('href="./manifest.webmanifest"'), 'dist: манифест подключён относительным путём');
    check(html.includes('src="./assets/') && html.includes('href="./assets/'), 'dist: скрипты и стили подключены относительными путями');
    check(!/(?:src|href)="\/assets\//.test(html), 'dist: нет абсолютных путей к /assets/');
    check(!html.includes('/src/main.tsx'), 'dist: нет ссылки на исходный main.tsx');
    check(html.includes('apple-touch-icon'), 'dist: apple-touch-icon подключён');
    check(html.includes('manifest.webmanifest'), 'dist: манифест присутствует');
  }

  for (const relative of [
    'manifest.webmanifest',
    'sw.js',
    'favicon.svg',
    'icons/icon-192.png',
    'icons/icon-512.png',
    'icons/icon-maskable-512.png',
    'icons/apple-touch-icon.png',
  ]) {
    check(existsSync(path.join(DIST, relative)), `dist/${relative} существует`);
  }

  const assetsDir = path.join(DIST, 'assets');
  for (const appId of apps.map((app) => app.id)) {
    check(existsSync(path.join(assetsDir, `${appId}.svg`)) || existsSync(path.join(DIST, 'apps/icons', `${appId}.svg`)), `dist: иконка ${appId}.svg`);
    check(existsSync(path.join(DIST, 'apps/icons', `${appId}.png`)), `dist: PNG-иконка ${appId}.png`);
    for (const shotIndex of [1, 2, 3]) {
      check(existsSync(path.join(DIST, 'apps/shots', `${appId}-${shotIndex}.svg`)), `dist: скриншот ${appId}-${shotIndex}.svg`);
    }
  }

  // Все относительные ссылки из manifest должны существовать в dist.
  if (manifest) {
    for (const icon of manifest.icons ?? []) {
      check(existsSync(path.join(DIST, icon.src)), `dist: иконка из манифеста ${icon.src}`);
    }
  }
} else {
  console.log('ℹ dist/ не найден — проверка сборки пропущена (сначала выполните npm run build).');
}

// ---------------------------------------------------------------------------
// Итог
// ---------------------------------------------------------------------------
console.log(`Пройдено проверок: ${passed.length}`);
if (errors.length > 0) {
  console.error(`\nОшибок: ${errors.length}`);
  for (const error of errors) console.error(`  ✗ ${error}`);
  process.exit(1);
}
console.log(`✓ Данные и ассеты в порядке: ${apps.length} приложений, ${categorySlugs.length} категорий, ${editorialIds.length} подборок.`);
