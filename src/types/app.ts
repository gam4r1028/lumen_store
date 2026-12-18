export type Platform = 'ios' | 'android' | 'desktop';

export type BrowserId =
  | 'safari'
  | 'chrome'
  | 'edge'
  | 'firefox'
  | 'samsung'
  | 'opera'
  | 'yandex'
  | 'other';

export type InstallMethodType =
  | 'original-pwa'
  | 'ios-profile'
  | 'guide'
  | 'standard-pwa';

export type DisplayMode = 'standalone' | 'fullscreen' | 'minimal-ui' | 'browser';

export interface InstallationMethod {
  type: InstallMethodType;
  label: string;
  description: string;
}

export interface PwaMeta {
  https: boolean;
  manifest: boolean;
  serviceWorker: boolean;
  startUrl: string;
  scope: string;
  display: DisplayMode;
  themeColor: string;
}

export interface AppFeature {
  title: string;
  text: string;
}

export interface AppScreenshot {
  src: string;
  alt: string;
}

export interface AppCompatibility {
  ios: string;
  android: string;
  desktop: string;
}

export type AppBadge = 'Выбор редакции' | 'Новое' | 'Популярное' | 'Нишевый фаворит';

export interface AppItem {
  id: string;
  name: string;
  tagline: string;
  developer: string;
  category: string;
  rating: number;
  reviews: number;
  /** Редакционная популярность 0–100, используется для сортировки. */
  popularity: number;
  addedAt: string;
  updatedAt: string;
  tags: string[];
  icon: string;
  accent: string;
  badge?: AppBadge;
  description: string[];
  features: AppFeature[];
  platforms: Platform[];
  languages: string[];
  ageRating: string;
  price: string;
  screenshots: AppScreenshot[];
  originalUrl: string;
  pwa: PwaMeta;
  compatibility: AppCompatibility;
  installationMethods: InstallationMethod[];
}

export interface Category {
  slug: string;
  name: string;
  shortName?: string;
  description: string;
  icon: string;
  color: string;
}
