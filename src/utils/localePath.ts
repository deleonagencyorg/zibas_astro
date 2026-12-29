import type { Locale } from '../i18n/i18n';
import { routesConfig } from '../config/routes';

export interface LocalePathMaps {
  recipes: Record<Locale, Record<string, string>>;
  news: Record<Locale, Record<string, string>>;
}

const EXTRA_SECTION_PAIRS: Array<[string, string]> = [
  ['noticias', 'news'],
];

function sectionPairs(): Array<[string, string]> {
  const pairs = routesConfig
    .map((route) => [route.slugs.es, route.slugs.en] as [string, string])
    .filter(([esSlug, enSlug]) => Boolean(esSlug && enSlug));
  return [...pairs, ...EXTRA_SECTION_PAIRS];
}

function translateSection(section: string, targetLocale: Locale): string {
  for (const [esSlug, enSlug] of sectionPairs()) {
    if (section === esSlug || section === enSlug) {
      return targetLocale === 'es' ? esSlug : enSlug;
    }
  }
  return section;
}

function translateMappedSlug(
  slug: string,
  targetLocale: Locale,
  maps: Record<Locale, Record<string, string>> | undefined,
): string {
  return maps?.[targetLocale]?.[slug] || slug;
}

export function emptyLocalePathMaps(): LocalePathMaps {
  return {
    recipes: { es: {}, en: {} },
    news: { es: {}, en: {} },
  };
}

export function translatePath(
  pathname: string,
  targetLocale: Locale,
  maps: LocalePathMaps = emptyLocalePathMaps(),
): string {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 0) return `/${targetLocale}/`;

  const [, section, slug, ...rest] = parts;
  if (!section) return `/${targetLocale}/`;

  const targetSection = translateSection(section, targetLocale);
  if (!slug) return `/${targetLocale}/${targetSection}/`;

  const isRecipeSection = section === 'recetas' || section === 'recipes';
  const isNewsSection = section === 'blog' || section === 'noticias' || section === 'news';
  const targetSlug = isRecipeSection
    ? translateMappedSlug(slug, targetLocale, maps.recipes)
    : isNewsSection
      ? translateMappedSlug(slug, targetLocale, maps.news)
      : slug;
  const suffix = rest.length > 0 ? `/${rest.join('/')}` : '';
  return `/${targetLocale}/${targetSection}/${targetSlug}${suffix}/`.replace(/\/{2,}/g, '/');
}
