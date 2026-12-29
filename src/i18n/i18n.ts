import type { RequestLocaleContext } from './requestContext';
import { buildCommonTranslations } from './commonTranslations';
import esRecipes from '../locales/es/recipes.json';
import enRecipes from '../locales/en/recipes.json';
import esNews from '../locales/es/news.json';
import enNews from '../locales/en/news.json';
import esBrands from '../locales/es/brands.json';
import enBrands from '../locales/en/brands.json';
import esAboutUs from '../locales/es/aboutus.json';
import enAboutUs from '../locales/en/aboutus.json';

export type Locale = 'es' | 'en';
export type TranslationKey = string;

declare global {
  interface Window {
    __cmsCommonTexts?: Partial<Record<Locale, Record<string, string>>>;
    __cmsCommonLocale?: Locale;
  }
}

const locales: Record<Locale, true> = { es: true, en: true };

const localNamespaces = {
  es: {
    recipes: esRecipes,
    news: esNews,
    brands: esBrands,
    aboutus: esAboutUs,
  },
  en: {
    recipes: enRecipes,
    news: enNews,
    brands: enBrands,
    aboutus: enAboutUs,
  },
} as const;

type LocalNamespace = keyof typeof localNamespaces.es;

function isLocalNamespace(namespace: string): namespace is LocalNamespace {
  return namespace === 'recipes' || namespace === 'news' || namespace === 'brands' || namespace === 'aboutus';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function mergeCmsOverLocal(local: unknown, cms: unknown): unknown {
  if (cms === undefined || cms === null || cms === '') return local;
  if (!isRecord(local) || !isRecord(cms)) return cms;

  const merged: Record<string, unknown> = { ...local };
  for (const [key, value] of Object.entries(cms)) {
    merged[key] = key in local ? mergeCmsOverLocal(local[key], value) : value;
  }
  return merged;
}

function withBrandButtonAlias(namespaceTree: unknown): unknown {
  if (!isRecord(namespaceTree) || !isRecord(namespaceTree.home)) return namespaceTree;
  const home = { ...namespaceTree.home };
  if (typeof home.text_button === 'string' && home.text_button) {
    home.textButton = home.text_button;
  }
  return { ...namespaceTree, home };
}

function resolveGalleryNamespace(tree: Record<string, unknown>): unknown {
  if (isRecord(tree.gallery)) return tree.gallery;
  if (isRecord(tree.home) && isRecord(tree.home.gallery)) return tree.home.gallery;
  return {};
}

function resolveNamespace(namespace: string, locale: Locale, tree: Record<string, unknown>): unknown {
  if (namespace === 'common') return tree;

  if (isLocalNamespace(namespace)) {
    const localTree = localNamespaces[locale][namespace];
    const merged = mergeCmsOverLocal(localTree, tree[namespace]);
    return namespace === 'brands' ? withBrandButtonAlias(merged) : merged;
  }

  if (namespace === 'gallery') return resolveGalleryNamespace(tree);

  return tree[namespace];
}

export function t(key: TranslationKey, options?: { locale?: Locale; namespace?: string }): any {
  const locale = options?.locale || getLocale();
  const namespace = options?.namespace || 'common';
  const tree = buildCommonTranslations(getCurrentCommonTexts(locale));
  let result: unknown = resolveNamespace(namespace, locale, tree);

  if (!key) {
    return result && typeof result === 'object' ? result : {};
  }
  if (!result || typeof result !== 'object') return undefined;

  for (const part of key.split('.')) {
    if (result && typeof result === 'object' && part in result) {
      result = Reflect.get(result, part);
    } else {
      return undefined;
    }
  }

  if (typeof result === 'string' || typeof result === 'number' || typeof result === 'boolean') {
    return String(result);
  }
  return result ?? undefined;
}

export function getCurrentCommonTexts(locale: Locale = getLocale()): Record<string, string> {
  if (typeof window !== 'undefined') {
    return window.__cmsCommonTexts?.[locale] ?? {};
  }
  const store = globalThis.__requestLocale?.getStore();
  if (!store?.commonTexts || store.locale !== locale) return {};
  return store.commonTexts;
}

export function setLocale(locale: Locale): void {
  if (!(locale in locales)) return;
  if (typeof window !== 'undefined') window.__cmsCommonLocale = locale;
  const store = requestLocaleStore();
  if (store) {
    store.locale = locale;
    return;
  }
  if (typeof window !== 'undefined') {
    localStorage.setItem('locale', locale);
    window.dispatchEvent(new CustomEvent('localeChanged', { detail: { locale } }));
  }
}

export function getLocale(): Locale {
  return requestLocaleStore()?.locale
    ?? (typeof window !== 'undefined' ? window.__cmsCommonLocale : undefined)
    ?? 'es';
}

function requestLocaleStore(): RequestLocaleContext | undefined {
  return globalThis.__requestLocale?.getStore();
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === 'locale' && (event.newValue === 'es' || event.newValue === 'en')) {
      window.__cmsCommonLocale = event.newValue;
      window.location.reload();
    }
  });
}

export default { t, setLocale, getLocale };
