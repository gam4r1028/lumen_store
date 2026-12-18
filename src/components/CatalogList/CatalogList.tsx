import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ArrowDownUp, ListFilter, SlidersHorizontal } from 'lucide-react';
import type { AppItem } from '../../types/app';
import { pluralize } from '../../lib/format';
import {
  filterAppsByMethod,
  METHOD_FILTER_OPTIONS,
  SORT_OPTIONS,
  sortApps,
  type MethodFilter,
  type SortKey,
} from '../../lib/search';
import { AppListRow } from '../AppListRow/AppListRow';
import { PickerSheet } from './PickerSheet';
import styles from './CatalogList.module.css';

export const PAGE_SIZE = 24;

interface CatalogListProps {
  apps: AppItem[];
  defaultSort?: SortKey;
  defaultMethod?: MethodFilter;
  showSort?: boolean;
  showMethodFilter?: boolean;
  pageSize?: number;
  trailing?: 'install' | 'chevron';
  emptyTitle?: string;
  emptyText?: string;
  emptyAction?: ReactNode;
}

/**
 * Список каталога с сортировкой, фильтром по способам установки и
 * инкрементальным выводом. Для тысяч записей рендерится только видимый срез.
 */
export function CatalogList({
  apps,
  defaultSort = 'popular',
  defaultMethod = 'all',
  showSort = true,
  showMethodFilter = true,
  pageSize = PAGE_SIZE,
  trailing = 'install',
  emptyTitle = 'Ничего не подходит',
  emptyText = 'Попробуйте выбрать другой способ установки или сбросить фильтр.',
  emptyAction,
}: CatalogListProps) {
  const [sort, setSort] = useState<SortKey>(defaultSort);
  const [method, setMethod] = useState<MethodFilter>(defaultMethod);
  const [visible, setVisible] = useState(pageSize);
  const [picker, setPicker] = useState<'sort' | 'method' | null>(null);

  const methodOptions = useMemo(() => {
    const available = new Set<MethodFilter>(['all']);
    for (const app of apps) {
      for (const item of app.installationMethods) available.add(item.type);
    }
    return METHOD_FILTER_OPTIONS.filter((option) => available.has(option.value));
  }, [apps]);

  useEffect(() => {
    if (method !== 'all' && !methodOptions.some((option) => option.value === method)) {
      setMethod('all');
    }
  }, [method, methodOptions]);

  useEffect(() => {
    setVisible(pageSize);
  }, [sort, method, pageSize]);

  const processed = useMemo(() => {
    const filtered = filterAppsByMethod(apps, method);
    return sortApps(filtered, sort);
  }, [apps, method, sort]);

  // Выбранный способ мог стать недоступным после смены категории — эффект выше сбросит его на «все».
  const effective = processed;

  const shown = effective.slice(0, visible);
  const remaining = effective.length - shown.length;

  const activeSort = SORT_OPTIONS.find((option) => option.value === sort) ?? SORT_OPTIONS[0];
  const activeMethod = METHOD_FILTER_OPTIONS.find((option) => option.value === method) ?? METHOD_FILTER_OPTIONS[0];
  const hasActiveFilter = method !== 'all';

  return (
    <div className={styles.root}>
      {showSort || showMethodFilter ? (
        <div className={styles.toolbar}>
          {showSort ? (
            <button
              type="button"
              className={styles.toolButton}
              onClick={() => setPicker('sort')}
              aria-label={`Сортировка: ${activeSort.label}`}
            >
              <ArrowDownUp size={15} strokeWidth={2.3} aria-hidden="true" />
              <span className={styles.toolText}>{activeSort.label}</span>
            </button>
          ) : null}
          {showMethodFilter && methodOptions.length > 1 ? (
            <button
              type="button"
              className={styles.toolButton}
              data-active={hasActiveFilter || undefined}
              onClick={() => setPicker('method')}
              aria-label={`Фильтр по способу установки: ${activeMethod.label}`}
            >
              {hasActiveFilter ? (
                <ListFilter size={15} strokeWidth={2.3} aria-hidden="true" />
              ) : (
                <SlidersHorizontal size={15} strokeWidth={2.3} aria-hidden="true" />
              )}
              <span className={styles.toolText}>
                {hasActiveFilter ? activeMethod.label : 'Способ установки'}
              </span>
              {hasActiveFilter ? <span className={styles.toolDot} aria-hidden="true" /> : null}
            </button>
          ) : null}
        </div>
      ) : null}

      {effective.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon} aria-hidden="true">
            <SlidersHorizontal size={24} strokeWidth={2} />
          </span>
          <h3 className={styles.emptyTitle}>{emptyTitle}</h3>
          <p className={styles.emptyText}>{emptyText}</p>
          {emptyAction ??
            (hasActiveFilter ? (
              <button type="button" className={styles.emptyButton} onClick={() => setMethod('all')}>
                Сбросить фильтр
              </button>
            ) : null)}
        </div>
      ) : (
        <>
          <ul className={styles.list}>
            {shown.map((app, index) => (
              <AppListRow key={app.id} app={app} index={index} trailing={trailing} />
            ))}
          </ul>

          <div className={styles.footer}>
            <p className={styles.counter} aria-live="polite">
              Показано {shown.length} из {effective.length}{' '}
              {pluralize(effective.length, ['приложения', 'приложений', 'приложений'])}
            </p>
            {remaining > 0 ? (
              <button
                type="button"
                className={styles.moreButton}
                onClick={() => setVisible((value) => value + pageSize)}
              >
                Показать ещё {Math.min(remaining, pageSize)}
              </button>
            ) : null}
          </div>
        </>
      )}

      <PickerSheet
        open={picker === 'sort'}
        title="Сортировка"
        caption="Выберите, в каком порядке показывать приложения."
        value={sort}
        options={SORT_OPTIONS}
        onSelect={setSort}
        onClose={() => setPicker(null)}
      />
      <PickerSheet
        open={picker === 'method'}
        title="Способ установки"
        caption="Будут показаны приложения, для которых заявлен выбранный способ."
        value={method}
        options={methodOptions}
        onSelect={setMethod}
        onClose={() => setPicker(null)}
      />
    </div>
  );
}
