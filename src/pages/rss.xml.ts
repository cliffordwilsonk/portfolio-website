import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { site } from '../data/site';

export async function GET(context: APIContext) {
  const notes = (await getCollection('notes')).sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
  return rss({
    title: `Notes by ${site.name}`,
    description: 'What I learn building web and mobile apps in Ghana.',
    site: context.site!,
    items: notes.map((n) => ({
      title: n.data.title,
      description: n.data.description,
      pubDate: n.data.pubDate,
      categories: n.data.tags,
      link: `/notes/${n.id}/`,
    })),
    customData: '<language>en-gh</language>',
  });
}
