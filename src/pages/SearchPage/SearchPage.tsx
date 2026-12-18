import { useDeferredValue, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Tag, X } from 'lucide-react';
import { apps } from '../../data';
import { SEARCH_SUGGESTIONS, searchApps } from '../../lib/search';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { AboutButton } from '../../components/AboutSheet/AboutButton';
import { AppListRow } from '../../components/AppListRow/AppListRow';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import styles from './SearchPage.module.css';

function normalizeForCompare(value: string): string {
  return value.trim().toLowerCase().replace(/ё/g, 'е');
}

/** Динамический поиск по каталогу: название, описание, категория, разработчик, теги. */
export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const inputRef = useRef<HTMLInputElement>(null);
  const deferredQuery = useDeferredValue(query);

  const updateQuery = (value: string) => {
    setQuery(value);
    if (value.trim()) {
      setSearchParams({ q: value }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const clearQuery = () => {
    updateQuery('');
    inputRef.current?.focus();
  };

  const results = useMemo(() => searchApps(apps, deferredQuery), [deferredQuery]);
  const trimmed = deferredQuery.trim();
  const isSearching = trimmed.length > 0;
  const isStale = query !== deferredQuery;

  // Топ тегов каталога — для подсказок на пустом экране поиска.
  const topTags = useMemo(() => {
    const counter = new Map<string, number>();
    for (const app of apps) {
      for (const tag of app.tags) {
        counter.set(tag, (counter.get(tag) ?? 0) + 1);
      }
    }
    return Array.from(counter.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ru'))
      .slice(0, 10)
      .map(([tag]) => tag);
  }, []);

  const suggestions = useMemo(() => {
    const list = [...SEARCH_SUGGESTIONS];
    const normalizedQuery = normalizeForCompare(trimmed);
    for (const tag of topTags) {
      if (list.length >= 10) break;
      if (!list.some((item) => normalizeForCompare(item) === normalizeForCompare(tag))) {
        list.push(tag);
      }
    }
    return list.filter((item) => normalizeForCompare(item) !== normalizedQuery);
  }, [topTags, trimmed]);

  const applySuggestion = (value: string) => {
    updateQuery(value);
    inputRef.current?.focus();
  };

  return (
    <main className="page">
      <PageHeader
        eyebrow="Поиск"
        title="Что установим?"
        subtitle="Ищите по названию, описанию, категории, разработчику или тегу. Поиск работает мгновенно и не отправляет запросы в сеть."
        trailing={<AboutButton />}
      />

      <div className={styles.searchWrap}>
        <div className={styles.field}>
          <Search className={styles.fieldIcon} size={19} strokeWidth={2.3} aria-hidden="true" />
          <label htmlFor="catalog-search" className="sr-only">
            Поиск по каталогу
          </label>
          <input
            ref={inputRef}
            id="catalog-search"
            className={styles.input}
            type="search"
            inputMode="search"
            enterKeyHint="search"
            placeholder="Например, Claude, финансы или офлайн"
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-describedby="search-status"
          />
          {query ? (
            <button
              type="button"
              className={styles.clear}
              onClick={clearQuery}
              aria-label="Очистить поиск"
            >
              <X size={16} strokeWidth={2.6} aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <p id="search-status" className={styles.status} aria-live="polite" data-stale={isStale || undefined}>
          {isSearching
            ? `Найдено ${results.length} ${results.length === 1 ? 'приложение' : results.length < 5 && results.length > 0 ? 'приложения' : 'приложений'} по запросу «${trimmed}»`
            : 'Начните вводить запрос — результаты появятся сразу'}
        </p>
      </div>

      {isSearching ? (
        results.length > 0 ? (
          <ul className={`${styles.results} ${isStale ? styles.resultsStale : ''}`}>
            {results.map((app, index) => (
              <AppListRow key={app.id} app={app} index={index} trailing="install" />
            ))}
          </ul>
        ) : (
          <div className={styles.emptyWrap}>
            <EmptyState
              icon={Search}
              title="Ничего не найдено"
              text={`По запросу «${trimmed}» ничего нет. Проверьте написание или попробуйте одно из подсказанных слов.`}
            >
              <button type="button" className={styles.primaryButton} onClick={clearQuery}>
                Очистить поиск
              </button>
            </EmptyState>
            <div className={styles.suggestionsBlock}>
              <h2 className={styles.suggestionsTitle}>Попробуйте поискать</h2>
              <div className={styles.chips}>
                {suggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={styles.chip}
                    onClick={() => applySuggestion(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )
      ) : (
        <div className={styles.discover}>
          <section className={styles.discoverCard} aria-labelledby="search-how">
            <h2 className={styles.discoverTitle} id="search-how">
              Что можно найти
            </h2>
            <ul className={styles.tips}>
              <li>
                <strong>По названию</strong> — «Figma», «Notion», «2048».
              </li>
              <li>
                <strong>По задаче</strong> — «заметки», «фото», «переводы», «офлайн».
              </li>
              <li>
                <strong>По категории</strong> — «финансы», «игры», «дизайн».
              </li>
              <li>
                <strong>По разработчику</strong> — «Telegram», «Spotify» или «Anthropic».
              </li>
            </ul>
          </section>

          <section aria-labelledby="search-popular">
            <h2 className={styles.suggestionsTitle} id="search-popular">
              Популярные запросы
            </h2>
            <div className={styles.chips}>
              {SEARCH_SUGGESTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={styles.chip}
                  onClick={() => applySuggestion(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </section>

          <section aria-labelledby="search-tags" className={styles.tagsSection}>
            <h2 className={styles.suggestionsTitle} id="search-tags">
              <Tag size={16} strokeWidth={2.3} aria-hidden="true" />
              Частые теги
            </h2>
            <div className={styles.chips}>
              {topTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={styles.chipQuiet}
                  onClick={() => applySuggestion(tag)}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
