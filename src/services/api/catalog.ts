import { getFooterLabels, type FooterLabels } from './footer';
import { getHomePage, getPageBanners } from './pages';
import { getNavigation, type MenuItem } from './navigation';
import { getBlogPosts } from './news';
import { getAllProducts } from './products';
import { getAllRecipes } from './recipes';
import { getSocialMediaLinks, type SocialMediaLink } from './social-media';
import { getStockists, type StockistView } from './sections';

export function productsOr(locale: string): Promise<any[]> {
  return getAllProducts(locale);
}

export function recipesOr(locale: string): Promise<any[]> {
  return getAllRecipes(locale);
}

export function newsOr(locale: string) {
  return getBlogPosts(locale);
}

export function stockistsOr(locale: string): Promise<StockistView[]> {
  return getStockists(locale);
}

export function footerLabels(locale: string): Promise<FooterLabels> {
  return getFooterLabels(locale);
}

export async function menuOr(locale: string): Promise<MenuItem[]> {
  const navigation = await getNavigation(locale);
  return navigation.items.map((item) => ({ ...item, show: true }));
}

export function socialOf(locale: string): Promise<SocialMediaLink[]> {
  return getSocialMediaLinks(locale);
}

export async function bannersOr<T>(locale: string): Promise<T[]> {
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
}
