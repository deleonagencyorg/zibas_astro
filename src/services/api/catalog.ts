import { getFooterLabels, type FooterLabels } from './footer';
import { getHomePage, getPageBanners } from './pages';
import { getGalleryImages, type GalleryItem } from './gallery';
import { getNavigation, type MenuItem } from './navigation';
import { getBlogPosts } from './news';
import { getAllProducts } from './products';
import { getAllRecipes } from './recipes';
import { getSocialMediaLinks, socialUrl, type SocialMediaLink } from './social-media';
import { getAboutTimeline, getStockists, type StockistView } from './sections';

export async function preferList<T>(load: () => Promise<T[]>, _local: T[]): Promise<T[]> {
  return load();
}

export function productsOr(locale: string): Promise<any[]> {
  return getAllProducts(locale);
}

export function recipesOr(locale: string): Promise<any[]> {
  return getAllRecipes(locale);
}

export function newsOr(locale: string) {
  return getBlogPosts(locale);
}

export function galleryOr(locale: string, local: GalleryItem[]): Promise<GalleryItem[]> {
  return preferList(() => getGalleryImages(locale), local);
}

export function stockistsOr(locale: string, local: StockistView[]): Promise<StockistView[]> {
  return preferList(() => getStockists(locale), local);
}

export async function footerLabels(locale: string): Promise<Partial<FooterLabels>> {
  try {
    return await getFooterLabels(locale);
  } catch {
    return {};
  }
}

export async function menuOr(locale: string, _local: MenuItem[]): Promise<MenuItem[]> {
  const navigation = await getNavigation(locale);
  return navigation.items.map((item) => ({ ...item, show: true }));
}

export async function socialOf(locale: string): Promise<SocialMediaLink[]> {
  try {
    return await getSocialMediaLinks(locale);
  } catch {
    return [];
  }
}

export function socialValue(links: SocialMediaLink[], platform: string, _fallback: string): string {
  return socialUrl(links, platform);
}

export async function bannersOr<T>(locale: string): Promise<T[]> {
  try {
    const banners = getPageBanners(await getHomePage(locale));
    return banners.map((banner) => ({
      desktop: banner.desktop,
      mobile: banner.mobile,
      alt: banner.alt,
      title: banner.title,
      subtitle: banner.subtitle || banner.description,
      description: banner.description,
      link: banner.link || '#',
      url: banner.link || '#',
      type: banner.type,
      preview: '',
    })) as T[];
  } catch {
    return [] as T[];
  }
}

export async function timelineOr(
  locale: string,
  local: Array<{ year: string; image: string; text: string }>,
): Promise<Array<{ year: string; image: string; text: string }>> {
  try {
    const timeline = await getAboutTimeline(locale);
    if (timeline.length === 0) return local;
    return timeline.map((item) => ({ year: item.year, text: item.text, image: item.imageUrl }));
  } catch {
    return local;
  }
}
