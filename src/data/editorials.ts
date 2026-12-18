export interface EditorialCollection {
  id: string;
  kind: 'hero' | 'collection';
  eyebrow: string;
  kicker: string;
  title: string;
  subtitle: string;
  appIds: string[];
  categorySlug: string;
  readTime: string;
  artwork: {
    background: string;
    accent: string;
    ink: string;
    glow: string;
  };
}

export const editorials: EditorialCollection[] = [
  {
    id: 'ai-week',
    kind: 'hero',
    eyebrow: 'Спецпроект недели',
    kicker: 'Неделя искусственного интеллекта',
    title: 'ИИ, который всегда под рукой',
    subtitle:
      'Claude и Perplexity помогают разобраться в документах, найти ответ со ссылками на источники и собрать мысли в структуру — прямо из браузера.',
    appIds: ['claude', 'perplexity'],
    categorySlug: 'ai',
    readTime: '4 мин',
    artwork: {
      background: '#17130F',
      accent: '#E8956F',
      ink: '#FFF8F2',
      glow: '#3B2419',
    },
  },
  {
    id: 'image-lab',
    kind: 'collection',
    eyebrow: 'Подборка',
    kicker: 'Дизайн и фото',
    title: 'Лаборатория изображений',
    subtitle:
      'Figma, Photopea, Squoosh и Excalidraw заменяют целый набор тяжёлых программ. Макеты, ретушь, сжатие и схемы — во вкладке браузера.',
    appIds: ['figma', 'photopea', 'squoosh', 'excalidraw'],
    categorySlug: 'design-photo',
    readTime: '5 мин',
    artwork: {
      background: '#1D1520',
      accent: '#FF6B8A',
      ink: '#FFF4F7',
      glow: '#452034',
    },
  },
  {
    id: 'deep-work',
    kind: 'collection',
    eyebrow: 'Подборка',
    kicker: 'Продуктивность',
    title: 'Режим глубокой работы',
    subtitle:
      'Notion, Todoist и Miro собирают заметки, задачи и командные обсуждения в одном спокойном рабочем пространстве.',
    appIds: ['notion', 'todoist', 'miro'],
    categorySlug: 'productivity',
    readTime: '3 мин',
    artwork: {
      background: '#101826',
      accent: '#6DB8FF',
      ink: '#F2F8FF',
      glow: '#1B3457',
    },
  },
  {
    id: 'money-abroad',
    kind: 'collection',
    eyebrow: 'Подборка',
    kicker: 'Финансы',
    title: 'Деньги без границ',
    subtitle:
      'Wise и Revolut показывают прозрачный курс, помогают управлять счетами и картами, а также следят за расходами.',
    appIds: ['wise', 'revolut'],
    categorySlug: 'finance',
    readTime: '3 мин',
    artwork: {
      background: '#0F1F18',
      accent: '#8FE06B',
      ink: '#F3FFF0',
      glow: '#1D3D2A',
    },
  },
  {
    id: 'travel-light',
    kind: 'collection',
    eyebrow: 'Подборка',
    kicker: 'Путешествия',
    title: 'Собраться в дорогу',
    subtitle:
      'Trivago сравнивает цены на отели и помогает выбрать жильё рядом с нужными местами — без десятка открытых вкладок.',
    appIds: ['trivago'],
    categorySlug: 'travel',
    readTime: '2 мин',
    artwork: {
      background: '#1B1810',
      accent: '#FFD66B',
      ink: '#FFFDF4',
      glow: '#3C331B',
    },
  },
];

export const heroEditorial = editorials.find((item) => item.kind === 'hero')!;
export const weeklyCollections = editorials.filter((item) => item.kind === 'collection');

export function getEditorial(id: string | undefined): EditorialCollection | undefined {
  return id ? editorials.find((item) => item.id === id) : undefined;
}
