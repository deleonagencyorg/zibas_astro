import type { Locale } from '../../i18n/i18n';
import { emptyLocalePathMaps, type LocalePathMaps } from '../../utils/localePath';
import { cached } from './runtime';
import { getAllNews } from './news';
import { getAllRecipes } from './recipes';
import type { Recipe } from './types';
import type { CmsNewsItem } from './news';

function recipeImage(recipe: Recipe): string {
  return typeof recipe.image === 'string' ? recipe.image : recipe.image?.url || '';
}

function recipeProducts(recipe: Recipe): string {
  return [...(recipe.products ?? [])].sort().join(',');
}

function newsFingerprint(item: CmsNewsItem): string {
  return [item.publishedAt || '', item.category || '', item.author || ''].join('|');
}

function pairByKeys<T>(
  esItems: T[],
  enItems: T[],
  slugOf: (item: T) => string,
  keysOf: Array<(item: T) => string>,
): Record<Locale, Record<string, string>> {
  const maps: Record<Locale, Record<string, string>> = { es: {}, en: {} };
  const usedEn = new Set<number>();

  const remember = (esSlug: string, enSlug: string) => {
    if (!esSlug || !enSlug) return;
    maps.es[enSlug] = esSlug;
    maps.en[esSlug] = enSlug;
    maps.es[esSlug] = esSlug;
    maps.en[enSlug] = enSlug;
  };

  const pairUnique = (keyOf: (item: T) => string) => {
    esItems.forEach((esItem) => {
      const esSlug = slugOf(esItem);
      if (maps.en[esSlug]) return;
      const key = keyOf(esItem);
      if (!key) return;
      const matches = enItems
        .map((enItem, index) => ({ enItem, index }))
        .filter(({ enItem, index }) => !usedEn.has(index) && keyOf(enItem) === key);
      if (matches.length !== 1) return;
      usedEn.add(matches[0].index);
      remember(esSlug, slugOf(matches[0].enItem));
    });
  };

  pairUnique(slugOf);
  keysOf.forEach(pairUnique);

  const remainingEs = esItems.filter((item) => !maps.en[slugOf(item)]);
  const remainingEn = enItems.filter((item, index) => !usedEn.has(index) && !maps.es[slugOf(item)]);
  if (remainingEs.length === 1 && remainingEn.length === 1) {
    remember(slugOf(remainingEs[0]), slugOf(remainingEn[0]));
  }

  return maps;
}

export function getLocalePathMaps(): Promise<LocalePathMaps> {
  return cached('locale-path-maps', async () => {
    const [recipesEs, recipesEn, newsEs, newsEn] = await Promise.all([
      getAllRecipes('es'),
      getAllRecipes('en'),
      getAllNews('es'),
      getAllNews('en'),
    ]);

    if (recipesEs.length === 0 && recipesEn.length === 0 && newsEs.length === 0 && newsEn.length === 0) {
      return emptyLocalePathMaps();
    }

    return {
      recipes: pairByKeys(recipesEs, recipesEn, (recipe) => recipe.slug || recipe.id, [
        recipeImage,
        recipeProducts,
        (recipe) => (recipe.order == null ? '' : String(recipe.order)),
        (recipe) => [recipe.date || '', String(recipe.preparation_time ?? ''), String(recipe.people ?? '')].join('|'),
      ]),
      news: pairByKeys(
        newsEs,
        newsEn,
        (item) => item.slug || item.id,
        [newsFingerprint, (item) => item.publishedAt || ''],
      ),
    };
  });
}
