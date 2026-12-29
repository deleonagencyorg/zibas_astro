import { routesConfig } from '../config/routes';
import { emptyLocalePathMaps, type LocalePathMaps } from './localePath';

export const SITE = 'https://www.zibaspapas.com';

export function canonicalPath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  const withLeading = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

function staticPairs(): Array<[string, string]> {
  const pairs: Array<[string, string]> = [['/es/', '/en/']];
  for (const route of routesConfig) {
    const esSlug = route.slugs.es;
    const enSlug = route.slugs.en;
    if (!esSlug || !enSlug) continue;
    pairs.push([`/es/${esSlug}/`, `/en/${enSlug}/`]);
  }
  pairs.push(['/es/noticias/', '/en/news/']);
  return pairs;
}

export function hreflangAlternates(
  pathname: string,
  maps: LocalePathMaps = emptyLocalePathMaps(),
): { lang: 'es' | 'en'; path: string }[] {
  const path = canonicalPath(pathname);
  const pair = staticPairs().find(([es, en]) => path === es || path === en);
  if (pair) {
    return [
      { lang: 'es', path: pair[0] },
      { lang: 'en', path: pair[1] },
    ];
  }

  const productEs = path.match(/^\/es\/productos\/([^/]+)\/$/);
  if (productEs) {
    return [
      { lang: 'es', path },
      { lang: 'en', path: `/en/products/${productEs[1]}/` },
    ];
  }

  const productEn = path.match(/^\/en\/products\/([^/]+)\/$/);
  if (productEn) {
    return [
      { lang: 'es', path: `/es/productos/${productEn[1]}/` },
      { lang: 'en', path },
    ];
  }

  const recipeEs = path.match(/^\/es\/recetas\/([^/]+)\/$/);
  if (recipeEs) {
    const enSlug = maps.recipes.en[recipeEs[1]];
    if (!enSlug) return [];
    return [
      { lang: 'es', path },
      { lang: 'en', path: `/en/recipes/${enSlug}/` },
    ];
  }

  const recipeEn = path.match(/^\/en\/recipes\/([^/]+)\/$/);
  if (recipeEn) {
    const esSlug = maps.recipes.es[recipeEn[1]];
    if (!esSlug) return [];
    return [
      { lang: 'es', path: `/es/recetas/${esSlug}/` },
      { lang: 'en', path },
    ];
  }

  const newsEs = path.match(/^\/es\/(?:blog|noticias)\/([^/]+)\/$/);
  if (newsEs) {
    const enSlug = maps.news.en[newsEs[1]];
    if (!enSlug) return [];
    const enSection = path.includes('/noticias/') ? 'news' : 'blog';
    return [
      { lang: 'es', path },
      { lang: 'en', path: `/en/${enSection}/${enSlug}/` },
    ];
  }

  const newsEn = path.match(/^\/en\/(?:blog|news)\/([^/]+)\/$/);
  if (newsEn) {
    const esSlug = maps.news.es[newsEn[1]];
    if (!esSlug) return [];
    const esSection = path.includes('/news/') ? 'noticias' : 'blog';
    return [
      { lang: 'es', path: `/es/${esSection}/${esSlug}/` },
      { lang: 'en', path },
    ];
  }

  return [];
}
