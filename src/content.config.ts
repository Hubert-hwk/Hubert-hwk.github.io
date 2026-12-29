import { defineCollection, z } from 'astro:content';

/**
 * Future Markdown/MDX blog posts can be placed under `src/content/blog/`.
 * Legacy HTML posts remain preserved in `public/2026/` so zero existing URLs break.
 */
const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    tag: z.string().default('随笔'),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
