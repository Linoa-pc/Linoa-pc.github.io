import { defineContentConfig, defineCollection, z } from '@nuxt/content'

const docSchema = z.object({
  title: z.string(),
  description: z.string(),
  lead: z.string().optional(),
  section: z.string().optional(),
  navTitle: z.string().optional(),
  order: z.number().optional(),
})

export default defineContentConfig({
  collections: {
    docs: defineCollection({
      type: 'page',
      source: { include: 'docs/**/*.md', prefix: '/docs' },
      schema: docSchema,
    }),
    docsJa: defineCollection({
      type: 'page',
      source: { include: 'ja/docs/**/*.md', prefix: '/ja/docs' },
      schema: docSchema,
    }),
  },
})
