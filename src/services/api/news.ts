import { getEvery } from './client';
import { cmsLocale, withSiteFilter } from './config';
import { cached, cmsFailure } from './runtime';

export interface CmsNewsItem {
  id: string;
  title: string;
  slug?: string;
  subtitle?: string;
  image?: string;
  imageMobile?: string;
  video?: string;
  gallery?: string[];
  galleryMobile?: string[];
  content?: string;
  excerpt?: string;
  category?: string;
  tags?: string[];
  author?: string;
  publishedAt?: string | null;
  isPublished?: boolean;
  isFeatured?: boolean;
  languageCode?: string;
}

export function getAllNews(locale: string = 'es'): Promise<CmsNewsItem[]> {
  const language = cmsLocale(locale);
  return cached(`news:${language}`, async () => {
    try {
      return await getEvery<CmsNewsItem>(
        'v1/news',
        withSiteFilter({ languageCode: language, isPublished: true })
      );
    } catch (error) {
      return cmsFailure('news', error, []);
    }
  });
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  summary?: string;
  content?: string;
  image?: string;
  preview?: string;
  image_banner?: string;
  imageMobile?: string;
  video?: string;
  videos?: string[];
  gallery?: string[];
  galleryMobile?: string[];
  category?: string;
  tags?: string[];
  author?: string;
  published_date: string;
  isFeatured?: boolean;
}

function toDateValue(value?: string): number {
  if (!value) return 0;
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(value)) {
    const [d, m, y] = value.split('/').map(Number);
    return new Date(y, (m || 1) - 1, d || 1).getTime();
  }
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function toBlogPost(item: CmsNewsItem): BlogPost {
  const slug = item.slug || item.id;
  const image = typeof item.image === 'string' ? item.image : '';
  const video = item.video || undefined;
  return {
    id: slug,
    slug,
    title: item.title,
    subtitle: item.subtitle,
    summary: item.excerpt,
    content: item.content || '',
    image,
    preview: image,
    image_banner: image,
    imageMobile: item.imageMobile || image,
    video,
    videos: video ? [video] : [],
    gallery: item.gallery ?? [],
    galleryMobile: item.galleryMobile ?? [],
    category: item.category ? String(item.category).toLowerCase() : 'other',
    tags: item.tags,
    author: item.author || '',
    published_date: item.publishedAt ? String(item.publishedAt).slice(0, 10) : '',
    isFeatured: item.isFeatured === true,
  };
}

export async function getBlogPosts(locale: string): Promise<BlogPost[]> {
  const posts = (await getAllNews(locale)).map(toBlogPost);
  return posts.sort((a, b) => toDateValue(b.published_date) - toDateValue(a.published_date));
}

/** Top news = latest non-featured; Destacados = CMS isFeatured. */
export function splitNewsSections(
  posts: BlogPost[],
  { topLimit = 3, featuredLimit = 2 }: { topLimit?: number; featuredLimit?: number } = {},
) {
  const featured = posts.filter((post) => post.isFeatured).slice(0, featuredLimit);
  const featuredIds = new Set(featured.map((post) => post.id));
  const top = posts.filter((post) => !featuredIds.has(post.id)).slice(0, topLimit);
  return { top, featured };
}
