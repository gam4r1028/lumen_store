import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import type { AppItem } from '../../types/app';
import { getAppsByIds } from '../../data';
import { pluralize } from '../../lib/format';
import { useFavorites } from '../../contexts/FavoritesContext';
import { useToast } from '../../contexts/ToastContext';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { AboutButton } from '../../components/AboutSheet/AboutButton';
import { AppListRow } from '../../components/AppListRow/AppListRow';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import styles from './FavoritesPage.module.css';

/** Избранное: список из localStorage, удаление, пустое состояние. */
export function FavoritesPage() {
  const { favoriteIds, toggleFavorite, count } = useFavorites();
  const { showToast } = useToast();

  const items = useMemo(() => getAppsByIds(favoriteIds), [favoriteIds]);

  const handleRemove = useCallback(
    (app: AppItem) => {
      toggleFavorite(app.id);
      showToast(`«${app.name}» убрано из избранного`);
    },
    [toggleFavorite, showToast],
  );

  const subtitle = count
    ? `${count} ${pluralize(count, ['приложение', 'приложения', 'приложений'])} в подборке · хранится в этом браузере`
    : 'Приложения, которые вы отметили сердцем';

  return (
    <main className="page">
      <PageHeader eyebrow="Коллекция" title="Избранное" subtitle={subtitle} trailing={<AboutButton />} />

      {items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Пока пусто"
          text="Откройте любое приложение и нажмите на сердце — оно появится здесь и сохранится в этом браузере, даже после перезагрузки."
        >
          <Link to="/apps" className={styles.primaryLink}>
            Перейти в каталог
          </Link>
        </EmptyState>
      ) : (
        <>
          <ul className={styles.list}>
            {items.map((app, index) => (
              <AppListRow
                key={app.id}
                app={app}
                index={index}
                trailing="remove"
                onRemove={handleRemove}
              />
            ))}
          </ul>
          <div className={styles.note}>
            <Heart size={16} strokeWidth={2.2} aria-hidden="true" />
            <p>
              Избранное хранится только в localStorage этого браузера и не синхронизируется между
              устройствами. Нажмите на значок рядом с приложением, чтобы убрать его из коллекции.
            </p>
          </div>
        </>
      )}
    </main>
  );
}
