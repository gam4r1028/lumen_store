import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { SubPageHeader } from '../../components/SubPageHeader/SubPageHeader';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import styles from './NotFoundPage.module.css';

/** Служебная страница для неизвестных маршрутов. */
export function NotFoundPage() {
  return (
    <div className="subpage">
      <SubPageHeader title="Страница не найдена" fallbackTo="/" />
      <main className={styles.main}>
        <p className={styles.code} aria-hidden="true">
          404
        </p>
        <EmptyState
          icon={Compass}
          title="Такой страницы нет"
          text="Возможно, ссылка устарела или в адресе опечатка. Вернитесь на главную или откройте каталог — там всегда есть что установить."
        >
          <Link to="/" className={styles.primary}>
            На главную
          </Link>
          <Link to="/apps" className={styles.secondary}>
            В каталог
          </Link>
        </EmptyState>
      </main>
    </div>
  );
}
