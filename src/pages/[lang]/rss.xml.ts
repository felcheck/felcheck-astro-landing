import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPostsByLang, getPostSlug } from '@/lib/posts';
import { getDictionary, locales } from '@/i18n';

export function getStaticPaths() {
  return locales.map((lang) => ({ params: { lang } }));
}

export async function GET(context: APIContext) {
  const { lang } = context.params;
  const posts = await getPostsByLang(lang!);
  const dict = getDictionary(lang!);

  return rss({
    title: dict.common.siteName,
    description: dict.home.bio,
    site: context.site!,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: new Date(post.data.date),
      description: post.data.summary || '',
      link: `/${lang}/blog/${getPostSlug(post)}/`,
    })),
  });
}
