import { getCollection } from 'astro:content';
import type { CollectionEntry } from 'astro:content';

type BlogPost = CollectionEntry<'blog'>;

function isDraft(post: BlogPost): boolean {
  const { draft } = post.data;
  return draft === true || draft === 'true';
}

export async function getPostsByLang(lang: string): Promise<BlogPost[]> {
  const posts = await getCollection('blog', ({ data }) => {
    return data.lang === lang && !isDraft({ data } as BlogPost);
  });
  return posts.sort((a, b) => new Date(b.data.date).getTime() - new Date(a.data.date).getTime());
}

export async function getAllTags(lang: string): Promise<string[]> {
  const posts = await getPostsByLang(lang);
  const tags = new Set<string>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      tags.add(tag);
    }
  }
  return [...tags].sort();
}

export async function getPostsByTag(lang: string, tag: string): Promise<BlogPost[]> {
  const posts = await getPostsByLang(lang);
  return posts.filter((post) => post.data.tags.includes(tag));
}

export async function getRelatedPosts(
  currentPost: BlogPost,
  lang: string,
  limit = 3,
): Promise<BlogPost[]> {
  const posts = await getPostsByLang(lang);
  const currentTags = new Set(currentPost.data.tags);

  return posts
    .filter((post) => post.id !== currentPost.id)
    .map((post) => ({
      post,
      score: post.data.tags.filter((tag) => currentTags.has(tag)).length,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ post }) => post);
}

export async function getLatestPosts(lang: string, limit = 3): Promise<BlogPost[]> {
  const posts = await getPostsByLang(lang);
  return posts.slice(0, limit);
}

export function getPostSlug(post: BlogPost): string {
  // id is like "en/urbemena" — strip the lang prefix for the URL slug
  return post.id.replace(/^(en|es)\//, '');
}
