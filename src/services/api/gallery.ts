import { cmsClient } from './client';
import { cmsLocale, withSiteFilter } from './config';
import { mediaUrl, type CmsMultimedia } from './multimedia';

interface CmsGalleryImage {
  id: string;
  alt: string;
  caption?: string;
  order: number;
  image?: CmsMultimedia | null;
}

export interface GalleryItem {
  url: string;
  alt: string;
}

interface GalleryListResponse {
  data: CmsGalleryImage[];
}

async function fetchGalleryImages(locale: string): Promise<GalleryItem[]> {
  const language = cmsLocale(locale);
  const response = await cmsClient.get<GalleryListResponse>(
    'v1/gallery',
    withSiteFilter({
      page: 1,
      pageSize: 100,
      languageCode: language,
    })
  );

  return (response.data ?? [])
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((item) => ({
      url: mediaUrl(item.image),
      alt: item.alt || '',
    }))
    .filter((item) => item.url);
}

export async function getGalleryImages(locale: string = 'es'): Promise<GalleryItem[]> {
  try {
    const items = await fetchGalleryImages(locale);
    if (items.length > 0 || cmsLocale(locale) === 'es') {
      return items;
    }
    return fetchGalleryImages('es');
  } catch (error) {
    console.error('[CMS Error al obtener galería:', error);
    return [];
  }
}
