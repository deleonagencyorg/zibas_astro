import type { Locale } from './i18n';

export const uiLabels = {
  es: {
    close: 'Cerrar',
    closeVideo: 'Cerrar video',
    previous: 'Anterior',
    next: 'Siguiente',
    previousMessage: 'Mensaje anterior',
    nextMessage: 'Siguiente mensaje',
    breadcrumb: 'Ruta de navegación',
    shareOnFacebook: 'Compartir en Facebook',
    shareOnInstagram: 'Compartir en Instagram',
    sendMessage: 'Enviar un mensaje',
    viewRecipeDetails: (title: string) => `Ver detalle de ${title.replace(/\s+/g, ' ').trim()}`,
    watchVideo: (title: string) => `Ver video de ${title.replace(/\s+/g, ' ').trim()}`,
    languageModelGuide: 'Guía para modelos de lenguaje',
  },
  en: {
    close: 'Close',
    closeVideo: 'Close video',
    previous: 'Previous',
    next: 'Next',
    previousMessage: 'Previous message',
    nextMessage: 'Next message',
    breadcrumb: 'Breadcrumb',
    shareOnFacebook: 'Share on Facebook',
    shareOnInstagram: 'Share on Instagram',
    sendMessage: 'Send a message',
    viewRecipeDetails: (title: string) => `View details of ${title.replace(/\s+/g, ' ').trim()}`,
    watchVideo: (title: string) => `Watch video of ${title.replace(/\s+/g, ' ').trim()}`,
    languageModelGuide: 'Guide for language models',
  },
} as const;

export function labelsFor(locale: Locale) {
  return uiLabels[locale] ?? uiLabels.es;
}

export function pageLocale(pathname: string): Locale {
  return pathname.split('/').filter(Boolean)[0] === 'en' ? 'en' : 'es';
}
