import { cmsClient } from './client';
import { cmsLocale } from './config';
import { cached, cmsFailure } from './runtime';
import type { Brand, CMSBrandsResponse, CMSBrandRaw } from './types';

function mapBrand(item: CMSBrandRaw, locale: string): Brand {
  const language = item.brandLanguages?.find((entry) => entry.code === cmsLocale(locale));
  return {
    id: item.id,
    slug: item.slug,
    name: language?.name || item.name,
    logoUrl: language?.logoUrl || item.logoUrl || item.logo_url || '',
    background: item.background,
    link: language?.link,
    caption: language?.caption,
  };
}

export function getAllBrands(locale: string = 'es'): Promise<Brand[]> {
  const language = cmsLocale(locale);
  return cached(`brands:${language}`, async () => {
    try {
      const response = await cmsClient.get<CMSBrandsResponse>('v1/brands', {
        page: 1,
        pageSize: 100,
        languageCode: language,
      });
      return (response.data ?? []).map((brand) => mapBrand(brand, locale));
    } catch (error) {
      return cmsFailure('brands', error, []);
    }
  });
}
