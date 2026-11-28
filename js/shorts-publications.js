const ID = /^[A-Za-z0-9_-]{11}$/;
const PROFILE = /^[a-z]+(?:-[a-z]+)*$/;

export async function loadPublicShorts(base) {
  const response = await fetch(new URL('data/shorts-publications.json', base));
  if (!response.ok) return [];
  const entries = await response.json();
  if (!Array.isArray(entries)) return [];

  const now = Date.now();
  const items = entries.filter(entry => {
    if (!entry || entry.visibility !== 'public') return false;
    const { id, slug, artist, title, publishedAt } = entry;
    return typeof id === 'string' && ID.test(id) &&
      typeof slug === 'string' && PROFILE.test(slug) &&
      typeof artist === 'string' && artist.trim() &&
      typeof title === 'string' && title.trim() &&
      typeof publishedAt === 'string' &&
      /T\d{2}:\d{2}.*(?:Z|[+-]\d{2}:\d{2})$/.test(publishedAt) &&
      Date.parse(publishedAt) <= now;
  }).sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));

  const seen = new Set();
  return items.filter(({ id }) => {
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}
