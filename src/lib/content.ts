import { getCollection } from 'astro:content';
import { parseEntryPath, type Lang } from '../i18n/utils';

export async function getProjects(lang: Lang) {
  const all = await getCollection('projects');
  return all
    .map((e) => ({ ...e, ...parseEntryPath(e.filePath!) }))
    .filter((e) => e.lang === lang)
    .sort((a, b) => a.data.order - b.data.order);
}

/** Projects for a language; any slug not yet translated is filled in from English and flagged `fb`.
 *  `featured` true: the featured cards; false: projects listed under "Other projects". */
export async function getProjectsWithFallback(lang: Lang, featured = true) {
  const own = (await getProjects(lang)).map((p) => ({ ...p, fb: false }));
  const fill = lang === 'en' ? [] : (await getProjects('en')).filter((p) => !own.some((o) => o.slug === p.slug)).map((p) => ({ ...p, fb: true }));
  return [...own, ...fill].filter((p) => p.data.featured === featured).sort((a, b) => a.data.order - b.data.order);
}

export async function getPosts(lang?: Lang) {
  const all = await getCollection('blog', (e) => import.meta.env.DEV ? true : !e.data.draft);
  return all
    .map((e) => ({ ...e, ...parseEntryPath(e.filePath!) }))
    .filter((e) => (lang ? e.lang === lang : true))
    .sort((a, b) => +b.data.date - +a.data.date);
}
