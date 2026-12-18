import { NavLink } from 'react-router-dom';
import { Heart, House, LayoutGrid, Search, type LucideIcon } from 'lucide-react';
import { useFavorites } from '../../contexts/FavoritesContext';
import { cx } from '../../lib/format';
import styles from './TabBar.module.css';

interface TabItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const TABS: TabItem[] = [
  { to: '/', label: 'Сегодня', icon: House, end: true },
  { to: '/apps', label: 'Приложения', icon: LayoutGrid },
  { to: '/search', label: 'Поиск', icon: Search },
  { to: '/favorites', label: 'Избранное', icon: Heart },
];

/**
 * Нижняя навигация в стиле мобильных ОС: плавающая стеклянная капсула,
 * учитывающая безопасную зону снизу. Показывается только на корневых вкладках.
 */
export function TabBar() {
  const { count } = useFavorites();

  return (
    <nav className={styles.bar} aria-label="Основная навигация">
      {TABS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => cx(styles.tab, isActive && styles.active)}
        >
          {({ isActive }) => (
            <>
              <span className={styles.iconWrap} aria-hidden="true">
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} fill={isActive && to === '/favorites' && count > 0 ? 'currentColor' : 'none'} />
                {to === '/favorites' && count > 0 ? (
                  <span className={styles.badge}>{count > 99 ? '99+' : count}</span>
                ) : null}
              </span>
              <span className={styles.label}>{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
