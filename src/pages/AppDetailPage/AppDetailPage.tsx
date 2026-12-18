import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronRight,
  Download,
  Heart,
  Info,
  Languages,
  Layers,
  Monitor,
  Share2,
  Smartphone,
  Star,
} from 'lucide-react';
import type { AppItem } from '../../types/app';
import { getApp, getCategoryOfApp, getSimilarApps } from '../../data';
import {
  cx,
  formatCount,
  formatDate,
  formatRating,
  getHostname,
  pluralize,
} from '../../lib/format';
import { useFavorites } from '../../contexts/FavoritesContext';
import { useInstallation } from '../../components/InstallationManager/InstallationContext';
import { useToast } from '../../contexts/ToastContext';
import { SubPageHeader } from '../../components/SubPageHeader/SubPageHeader';
import { AppIcon } from '../../components/AppIcon/AppIcon';
import { AppListRow } from '../../components/AppListRow/AppListRow';
import { AppRailCard } from '../../components/AppRailCard/AppRailCard';
import { SectionHeader } from '../../components/SectionHeader/SectionHeader';
import { ScreenshotGallery } from '../../components/ScreenshotGallery/ScreenshotGallery';
import { InstallMethodsPreview } from '../../components/InstallationManager/InstallMethodsPreview';
import { PwaFacts } from '../../components/PwaFacts/PwaFacts';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import styles from './AppDetailPage.module.css';

function AppDetailContent({ app }: { app: AppItem }) {
  const category = getCategoryOfApp(app);
  const similar = useMemo(() => getSimilarApps(app, 6), [app]);
  const { isFavorite, toggleFavorite } = useFavorites();
  const { openInstall } = useInstallation();
  const { showToast } = useToast();
  const favorite = isFavorite(app.id);

  const handleFavorite = () => {
    toggleFavorite(app.id);
    showToast(
      favorite ? `«${app.name}» убрано из избранного` : `«${app.name}» добавлено в избранное`,
      favorite ? undefined : { tone: 'success' },
    );
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: `${app.name} — Слой`, text: app.tagline, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      showToast('Ссылка на приложение скопирована', { tone: 'success' });
    } catch (error) {
      // Пользователь закрыл системное окно «Поделиться» — это не ошибка.
      if (error instanceof DOMException && error.name === 'AbortError') return;
      showToast('Не удалось поделиться ссылкой', { tone: 'error' });
    }
  };

  const languageCount = app.languages.length;

  return (
    <div className="subpage">
      <SubPageHeader
        title={app.name}
        fallbackTo="/apps"
        backLabel="Назад"
        trailing={
          <button type="button" className={styles.shareButton} onClick={handleShare} aria-label="Поделиться приложением">
            <Share2 size={18} strokeWidth={2.2} aria-hidden="true" />
          </button>
        }
      />

      <main className={styles.main}>
        <section className={styles.hero} aria-labelledby="app-name">
          <div className={styles.heroTop}>
            <AppIcon src={app.icon} size={104} priority />
            <div className={styles.heroInfo}>
              {app.badge ? <span className={styles.badge}>{app.badge}</span> : null}
              <h1 className={styles.name} id="app-name">
                {app.name}
              </h1>
              <p className={styles.tagline}>{app.tagline}</p>
              {category ? (
                <Link to={`/category/${category.slug}`} className={styles.developerLink}>
                  {app.developer}
                  <ChevronRight size={14} strokeWidth={2.4} aria-hidden="true" />
                </Link>
              ) : (
                <span className={styles.developer}>{app.developer}</span>
              )}
            </div>
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.installButton} onClick={() => openInstall(app)}>
              <Download size={18} strokeWidth={2.4} aria-hidden="true" />
              Установить
            </button>
            <button
              type="button"
              className={cx(styles.favButton, favorite && styles.favActive)}
              onClick={handleFavorite}
              aria-pressed={favorite}
              aria-label={favorite ? `Убрать ${app.name} из избранного` : `Добавить ${app.name} в избранное`}
            >
              <Heart
                size={21}
                strokeWidth={2.2}
                fill={favorite ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            </button>
          </div>

          <p className={styles.priceLine}>
            {app.price} · {languageCount} {pluralize(languageCount, ['язык', 'языка', 'языков'])} · PWA
          </p>

          <dl className={styles.stats}>
            <div className={styles.stat}>
              <dt>Рейтинг</dt>
              <dd>
                <Star size={13} strokeWidth={0} fill="currentColor" aria-hidden="true" />
                {formatRating(app.rating)}
              </dd>
            </div>
            <div className={styles.stat}>
              <dt>Оценок</dt>
              <dd>{formatCount(app.reviews)}</dd>
            </div>
            <div className={styles.stat}>
              <dt>Возраст</dt>
              <dd>{app.ageRating}</dd>
            </div>
            <div className={styles.stat}>
              <dt>Добавлено</dt>
              <dd>{formatDate(app.addedAt).replace(/\s\d{4}$/, '')}</dd>
            </div>
          </dl>
        </section>

        <section className={styles.section} aria-labelledby="about-heading">
          <h2 className={styles.heading} id="about-heading">
            Описание
          </h2>
          <div className={styles.paragraphs}>
            {app.description.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="features-heading">
          <div className={styles.sectionHead}>
            <h2 className={styles.heading} id="features-heading">
              Возможности
            </h2>
            <span className={styles.caption}>
              {app.features.length}{' '}
              {pluralize(app.features.length, ['возможность', 'возможности', 'возможностей'])}
            </span>
          </div>
          <ul className={styles.features}>
            {app.features.map((feature) => (
              <li key={feature.title} className={styles.feature}>
                <span className={styles.featureIcon} aria-hidden="true">
                  <Check size={14} strokeWidth={3} />
                </span>
                <div>
                  <h3 className={styles.featureTitle}>{feature.title}</h3>
                  <p className={styles.featureText}>{feature.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <ScreenshotGallery screenshots={app.screenshots} appName={app.name} />

        <InstallMethodsPreview app={app} />

        <PwaFacts app={app} />

        <section className={styles.section} aria-labelledby="compat-heading">
          <h2 className={styles.heading} id="compat-heading">
            Совместимость
          </h2>
          <ul className={styles.compat}>
            <li className={styles.compatItem}>
              <span className={styles.compatIcon} aria-hidden="true">
                <Smartphone size={18} strokeWidth={2.1} />
              </span>
              <div>
                <h3 className={styles.compatTitle}>iPhone и iPad</h3>
                <p className={styles.compatText}>{app.compatibility.ios}</p>
              </div>
            </li>
            <li className={styles.compatItem}>
              <span className={styles.compatIcon} aria-hidden="true">
                <Smartphone size={18} strokeWidth={2.1} />
              </span>
              <div>
                <h3 className={styles.compatTitle}>Android</h3>
                <p className={styles.compatText}>{app.compatibility.android}</p>
              </div>
            </li>
            <li className={styles.compatItem}>
              <span className={styles.compatIcon} aria-hidden="true">
                <Monitor size={18} strokeWidth={2.1} />
              </span>
              <div>
                <h3 className={styles.compatTitle}>Компьютер</h3>
                <p className={styles.compatText}>{app.compatibility.desktop}</p>
              </div>
            </li>
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="info-heading">
          <h2 className={styles.heading} id="info-heading">
            Информация
          </h2>
          <dl className={styles.infoTable}>
            <div className={styles.infoRow}>
              <dt>Разработчик</dt>
              <dd>{app.developer}</dd>
            </div>
            {category ? (
              <div className={styles.infoRow}>
                <dt>Категория</dt>
                <dd>
                  <Link to={`/category/${category.slug}`} className={styles.infoLink}>
                    {category.name}
                    <ChevronRight size={15} strokeWidth={2.4} aria-hidden="true" />
                  </Link>
                </dd>
              </div>
            ) : null}
            <div className={styles.infoRow}>
              <dt>Дата добавления</dt>
              <dd>
                <span className={styles.dateValue}>
                  <CalendarDays size={15} strokeWidth={2.1} aria-hidden="true" />
                  {formatDate(app.addedAt)}
                </span>
              </dd>
            </div>
            <div className={styles.infoRow}>
              <dt>Обновлено</dt>
              <dd>{formatDate(app.updatedAt)}</dd>
            </div>
            <div className={styles.infoRow}>
              <dt>
                <span className={styles.dtInline}>
                  <Languages size={15} strokeWidth={2.1} aria-hidden="true" />
                  Языки
                </span>
              </dt>
              <dd className={styles.languages}>{app.languages.join(', ')}</dd>
            </div>
            <div className={styles.infoRow}>
              <dt>Возрастной рейтинг</dt>
              <dd>{app.ageRating}</dd>
            </div>
            <div className={styles.infoRow}>
              <dt>Цена</dt>
              <dd>{app.price}</dd>
            </div>
            <div className={styles.infoRow}>
              <dt>Технология</dt>
              <dd>PWA · HTTPS · Manifest · Service Worker</dd>
            </div>
          </dl>
        </section>

        <section className={styles.section} aria-labelledby="similar-heading">
          <SectionHeader
            id="similar-heading"
            title="Похожие приложения"
            subtitle="Из той же и соседних категорий"
          />
          <div className={`${styles.similarRail} no-scrollbar`}>
            {similar.map((item) => (
              <AppRailCard key={item.id} app={item} />
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="more-heading">
          <h2 className={styles.heading} id="more-heading">
            Смотрите также
          </h2>
          <ul className={styles.moreList}>
            {similar.slice(0, 3).map((item, index) => (
              <AppListRow key={item.id} app={item} index={index} trailing="chevron" />
            ))}
          </ul>
        </section>

        <section className={styles.siteCard} aria-label="Официальный сайт приложения">
          <div className={styles.siteText}>
            <p className={styles.siteEyebrow}>Официальный сайт</p>
            <p className={styles.siteUrl}>{getHostname(app.originalUrl)}</p>
            <p className={styles.siteFullUrl}>{app.originalUrl}</p>
          </div>
          <a
            className={styles.siteLink}
            href={app.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Открыть официальный сайт ${app.name} в новой вкладке`}
          >
            <ArrowUpRight size={20} strokeWidth={2.4} aria-hidden="true" />
          </a>
        </section>

        <p className={styles.disclaimer}>
          <Info size={15} strokeWidth={2.1} aria-hidden="true" />
          Экраны в галерее — иллюстративные мокапы, а не снимки реального интерфейса. Сведения о PWA и
          совместимости носят справочный характер: разработчик может изменить их в любой момент.
          Открывая официальный сайт, вы переходите на ресурс третьей стороны.
        </p>
      </main>
    </div>
  );
}

/** Страница приложения в духе карточки магазина приложений. */
export function AppDetailPage() {
  const { id } = useParams();
  const app = getApp(id);

  if (!app) {
    return (
      <div className="subpage">
        <SubPageHeader title="Приложение не найдено" fallbackTo="/apps" backLabel="Назад к каталогу" />
        <main className={styles.main}>
          <EmptyState
            icon={Layers}
            title="Приложение не найдено"
            text="Возможно, ссылка устарела или приложение было переименовано. Откройте каталог, чтобы найти его."
          >
            <Link to="/apps" className={styles.missingLink}>
              Перейти в каталог
            </Link>
          </EmptyState>
        </main>
      </div>
    );
  }

  return <AppDetailContent key={app.id} app={app} />;
}
