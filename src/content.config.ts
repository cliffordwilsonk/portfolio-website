import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      order: z.number(),
      kind: z.enum(['flagship', 'main', 'fun']),
      platform: z.enum(['web', 'android']),
      role: z.string(),
      timeline: z.string().optional(),
      stack: z.array(z.string()),
      live: z.url().optional(),
      repo: z.url().optional(),
      cover: image(),
      coverAlt: z.string(),
      coverCaption: z.string().optional(),
      gallery: z.array(z.object({ src: image(), alt: z.string(), caption: z.string().optional() })).default([]),
      relatedNote: z.string().optional(),
    }),
});

const notes = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    originalUrl: z.url().optional(),
    relatedProject: z.string().optional(),
  }),
});

export const collections = { projects, notes };
