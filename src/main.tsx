import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import { FavoritesProvider } from './contexts/FavoritesContext';
import { InstallationManagerProvider } from './components/InstallationManager/InstallationContext';
import { AboutProvider } from './contexts/AboutContext';
import './styles/tokens.css';
import './styles/global.css';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Не найден корневой элемент #root');
}

createRoot(container).render(
  <StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <FavoritesProvider>
          <InstallationManagerProvider>
            <AboutProvider>
              <App />
            </AboutProvider>
          </InstallationManagerProvider>
        </FavoritesProvider>
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>,
);

// Service worker регистрируем только в production-сборке.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const base = import.meta.env.BASE_URL || './';
    navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(() => {
      // Если регистрация недоступна (например, в приватном окне), каталог работает как обычный сайт.
    });
  });
}
