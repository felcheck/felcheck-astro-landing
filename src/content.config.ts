import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.string(),
    lang: z.enum(['en', 'es']),
    tags: z.array(z.string()),
    author: z.union([z.string(), z.array(z.string())]).optional(),
    subtitle: z.string().optional(),
    summary: z.string().optional(),
    image: z.string().optional(),
    imageCaption: z.string().optional(),
    showTOC: z.boolean().default(true),
    draft: z.union([z.boolean(), z.string()]).default(false),
    substackUrl: z.string().optional(),
  }),
});

export const collections = { blog };
