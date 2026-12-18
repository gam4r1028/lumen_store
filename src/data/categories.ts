import type { Category } from '../types/app';

export const categories: Category[] = [
  {
    slug: 'ai',
    name: 'ИИ',
    description:
      'Ассистенты и поиск, которые понимают контекст, работают с документами и помогают думать быстрее — без отдельного приложения.',
    icon: 'sparkles',
    color: '#BF5AF2',
  },
  {
    slug: 'productivity',
    name: 'Продуктивность',
    description:
      'Заметки, задачи и доски для совместной работы. Всё синхронизируется в облаке и открывается с любого устройства.',
    icon: 'list-checks',
    color: '#0A84FF',
  },
  {
    slug: 'finance',
    name: 'Финансы',
    description:
      'Платежи, переводы и управление счётом в веб-приложениях с банковским уровнем защиты и понятным интерфейсом.',
    icon: 'wallet',
    color: '#30D158',
  },
  {
    slug: 'games',
    name: 'Игры',
    shortName: 'Игры',
    description:
      'Небольшие игры, которые запускаются мгновенно, работают офлайн и не требуют установки из магазина.',
    icon: 'gamepad-2',
    color: '#FF9F0A',
  },
  {
    slug: 'design-photo',
    name: 'Дизайн и фото',
    description:
      'Редакторы изображений, макеты и быстрая обработка файлов прямо в браузере. Без тяжёлых загрузок и подписок на облако.',
    icon: 'image',
    color: '#FF375F',
  },
  {
    slug: 'tools',
    name: 'Инструменты',
    description:
      'Полезные утилиты на каждый день: обмен файлами, почта и другие задачи, которые удобно держать под рукой.',
    icon: 'wrench',
    color: '#64D2FF',
  },
  {
    slug: 'communication',
    name: 'Общение',
    description:
      'Мессенджеры и сервисы связи, которые быстро открываются, работают в фоне и синхронизируют переписку между устройствами.',
    icon: 'message-circle',
    color: '#5E5CE6',
  },
  {
    slug: 'music',
    name: 'Музыка',
    description:
      'Плееры и медиатеки с мгновенным доступом к любимым трекам, подкастам и плейлистам.',
    icon: 'music-2',
    color: '#32D74B',
  },
  {
    slug: 'travel',
    name: 'Путешествия',
    description:
      'Поиск жилья, маршрутов и полезных сервисов в поездке. Открыл, сравнил, забронировал.',
    icon: 'plane',
    color: '#FFD60A',
  },
  {
    slug: 'shopping',
    name: 'Покупки',
    description:
      'Маркетплейсы и сервисы доставки, которые превращают браузер в удобную витрину с быстрым заказом.',
    icon: 'shopping-bag',
    color: '#FF453A',
  },
  {
    slug: 'education',
    name: 'Образование',
    description:
      'Короткие уроки и тренажёры, которые легко встроить в день и превратить в привычку.',
    icon: 'graduation-cap',
    color: '#5AC8FA',
  },
  {
    slug: 'health',
    name: 'Здоровье и спорт',
    description:
      'Тренировки, активность и маршруты. Данные с устройств и карты — в одном веб-интерфейсе.',
    icon: 'activity',
    color: '#FF2D55',
  },
];

export const categoriesBySlug: Record<string, Category> = Object.fromEntries(
  categories.map((category) => [category.slug, category]),
);

export function getCategory(slug: string | undefined): Category | undefined {
  return slug ? categoriesBySlug[slug] : undefined;
}
