import type { CSSProperties } from 'react';
import { Info, Layers, Monitor, Moon, ShieldCheck, Smartphone, Sun, type LucideIcon } from 'lucide-react';
import { Sheet } from '../Sheet/Sheet';
import { BrandMark } from '../BrandMark/BrandMark';
import { InstallCatalogBanner } from '../InstallCatalogBanner/InstallCatalogBanner';
import { useTheme, type ThemePreference } from '../../contexts/ThemeContext';
import { apps } from '../../data';
import { categories } from '../../data/categories';
import { cx } from '../../lib/format';
import styles from './AboutSheet.module.css';

interface AboutSheetProps {
  open: boolean;
  onClose: () => void;
}

const THEME_ICONS: Record<ThemePreference, LucideIcon> = {
  dark: Moon,
  light: Sun,
  system: Monitor,
};

interface Principle {
  icon: LucideIcon;
  title: string;
  text: string;
}

const PRINCIPLES: Principle[] = [
  {
    icon: ShieldCheck,
    title: 'Честные способы установки',
    text: 'Каталог статический: у него нет сервера и доступа к сторонним сайтам. Событие beforeinstallprompt браузер выдаёт только для текущего сайта, поэтому установить чужое приложение одной кнопкой невозможно. Мы показываем только то, что работает: переход на официальный сайт, пошаговую инструкцию, профиль для iOS и установку из браузера.',
  },
  {
    icon: Smartphone,
    title: 'Профиль iOS — это Web Clip, а не PWA',
    text: 'Файл .mobileconfig собирается прямо в вашем браузере и добавляет ярлык на экран «Домой». Он открывает сайт на весь экран, но не даёт офлайн-режим service worker, push-уведомления и установку по манифесту. Профиль не подписан сертификатом разработчика, поэтому система покажет предупреждение.',
  },
  {
    icon: Layers,
    title: 'Данные остаются у вас',
    text: 'Избранное и выбранная тема хранятся только в localStorage этого браузера. Каталог не собирает статистику, не требует аккаунта и не отправляет данные на сервер.',
  },
  {
    icon: Info,
    title: 'Об иконках и экранах',
    text: 'Иконки приложений собраны из монохромных глифов Simple Icons (лицензия CC0) на собственных подложках каталога. Экраны в галерее — иллюстративные мокапы, а не снимки реальных интерфейсов сервисов.',
  },
  {
    icon: Info,
    title: 'Независимый проект',
    text: '«Слой» не связан с Apple, Google и сервисами, упомянутыми в каталоге. Названия, логотипы и товарные знаки принадлежат их владельцам. Данные о PWA носят справочный характер.',
  },
];

/** Нижний лист «О каталоге»: установка самого каталога, тема, принципы и дисклеймеры. */
export function AboutSheet({ open, onClose }: AboutSheetProps) {
  const { preference, setPreference, options } = useTheme();

  return (
    <Sheet open={open} onClose={onClose} size="tall" ariaLabel="О каталоге «Слой»">
      <div className={styles.root}>
        <div className={styles.brand}>
          <span className={styles.logoTile} aria-hidden="true">
            <BrandMark size={44} />
          </span>
          <div className={styles.brandText}>
            <p className={styles.eyebrow}>Каталог PWA-приложений</p>
            <h2 className={styles.title}>Слой</h2>
            <p className={styles.version}>Версия 1.0.0 · статическая сборка</p>
          </div>
        </div>

        <p className={styles.lead}>
          «Слой» собирает полезные веб-приложения в одном спокойном каталоге. Без установщиков,
          аккаунтов и лишних шагов: выбрали приложение, посмотрели честные способы установки — открыли
          на официальном сайте.
        </p>

        <dl className={styles.stats}>
          <div>
            <dt>Приложений</dt>
            <dd>{apps.length}</dd>
          </div>
          <div>
            <dt>Категорий</dt>
            <dd>{categories.length}</dd>
          </div>
          <div>
            <dt>Способов установки</dt>
            <dd>4</dd>
          </div>
        </dl>

        <section className={styles.block} aria-label="Установка каталога">
          <InstallCatalogBanner />
        </section>

        <section className={styles.block} aria-labelledby="about-theme">
          <h3 className={styles.blockTitle} id="about-theme">
            Оформление
          </h3>
          <div className={styles.segmented} role="group" aria-label="Тема оформления">
            {options.map((option) => {
              const Icon = THEME_ICONS[option.value];
              const active = preference === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  className={cx(styles.segment, active && styles.segmentActive)}
                  aria-pressed={active}
                  onClick={() => setPreference(option.value)}
                >
                  <Icon size={16} strokeWidth={2.2} aria-hidden="true" />
                  {option.label}
                </button>
              );
            })}
          </div>
          <p className={styles.segmentHint}>
            «Системная» следует настройке устройства и переключается автоматически. Выбор сохраняется
            в этом браузере.
          </p>
        </section>

        <section className={styles.block} aria-labelledby="about-principles">
          <h3 className={styles.blockTitle} id="about-principles">
            Как всё устроено
          </h3>
          <ul className={styles.principles}>
            {PRINCIPLES.map(({ icon: Icon, title, text }, index) => (
              <li key={title} className={styles.principle} style={{ '--i': index } as CSSProperties}>
                <span className={styles.principleIcon} aria-hidden="true">
                  <Icon size={18} strokeWidth={2.1} />
                </span>
                <div>
                  <h4 className={styles.principleTitle}>{title}</h4>
                  <p className={styles.principleText}>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <p className={styles.foot}>
          Сделано на React, TypeScript и Vite. Работает офлайн после первого визита.
          <br />© 2026 «Слой».
        </p>
      </div>
    </Sheet>
  );
}
