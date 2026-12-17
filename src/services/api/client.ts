import { cmsConfig } from './config';

const CMS_URL = cmsConfig.url;
const CMS_TOKEN = cmsConfig.token;
const CMS_ENVIRONMENT = cmsConfig.environment;

export const cmsClient = {
  async get<T>(endpoint: string, params: Record<string, string | number | boolean> = {}): Promise<T> {
    if (!CMS_URL || !CMS_TOKEN) {
      throw new Error('PUBLIC_CMS_URL and PUBLIC_CMS_TOKEN are required');
    }

    const baseUrl = CMS_URL.endsWith('/') ? CMS_URL : `${CMS_URL}/`;
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
    const url = new URL(`${baseUrl}${cleanEndpoint}`);

    url.search = new URLSearchParams(
      Object.entries(params)
        .filter(([, value]) => value != null)
        .map(([key, value]) => [key, String(value)])
    ).toString();

    const response = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${CMS_TOKEN}`,
        'Content-Type': 'application/json',
        ...(CMS_ENVIRONMENT
          ? {
              'X-CMS-Environment': CMS_ENVIRONMENT,
              ...(cmsConfig.siteId ? { 'X-CMS-Site': cmsConfig.siteId } : {}),
            }
          : {}),
      },
    });

    if (!response.ok) {
      throw new Error(`CMS Error ${response.status}: ${response.statusText} (${cleanEndpoint})`);
    }

    return response.json() as Promise<T>;
  },
};

interface CmsPage<T> {
  data?: T[];
  pagination?: { pageCount?: number };
}

export async function getEvery<T>(
  endpoint: string,
  params: Record<string, string | number | boolean | undefined> = {},
  pageSize = 100,
): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; page <= 50; page += 1) {
    const query: Record<string, string | number | boolean> = { page, pageSize };
    for (const [key, value] of Object.entries(params)) {
      if (value != null) query[key] = value;
    }
    const response = await cmsClient.get<CmsPage<T>>(endpoint, query);
    const batch = response.data ?? [];
    items.push(...batch);
    const pageCount = response.pagination?.pageCount ?? 1;
    if (page >= pageCount || batch.length === 0) break;
  }
  return items;
}
