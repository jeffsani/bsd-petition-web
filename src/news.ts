export interface NewsItem {
  title: string;
  url: string;
  source: string;
  date: string; // ISO
}

const NEWS_CACHE_KEY = "news:cache";
const NEWS_FRESH_MS = 30 * 60 * 1000; // 30 minutes
const FEED_URL =
  "https://www.cascadiadaily.com/wp-json/wp/v2/posts?categories=209&per_page=6&_fields=link,title,date";

interface NewsCache {
  fetchedAt: string;
  items: NewsItem[];
}

// Static fallback used when the feed can't be fetched and no cache exists.
const FALLBACK_NEWS: NewsItem[] = [
  {
    title: "Fewer kids are going to public school. Private, homeschool play a small part",
    url: "https://www.cascadiadaily.com/2026/dec/16/fewer-kids-are-going-to-public-school-private-homeschool-play-a-small-part/",
    source: "Cascadia Daily News",
    date: "2026-12-16",
  },
  {
    title: "Bellingham School Board votes to close two elementary schools",
    url: "https://www.bellinghamherald.com/latest-news/article318035155.html",
    source: "Bellingham Herald",
    date: "2026-11-12",
  },
  {
    title: "Attendance dropped after COVID-19. Bellingham schools got creative to keep kids in class",
    url: "https://www.cascadiadaily.com/2025/apr/06/attendance-dropped-after-covid-19-bellingham-schools-got-creative-to-keep-kids-in-class/",
    source: "Cascadia Daily News",
    date: "2025-04-06",
  },
];

function decodeEntities(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(parseInt(n, 10)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&rsquo;|&#8217;/g, "'")
    .replace(/&hellip;/g, "…")
    .replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—");
}

function isFresh(cache: NewsCache): boolean {
  const t = Date.parse(cache.fetchedAt);
  return !isNaN(t) && Date.now() - t < NEWS_FRESH_MS;
}

async function fetchFeed(): Promise<NewsItem[]> {
  const res = await fetch(FEED_URL, {
    signal: AbortSignal.timeout(4000),
    headers: { "User-Agent": "bsd-petition-web/1.0" },
  });
  if (!res.ok) throw new Error(`feed ${res.status}`);
  const posts = (await res.json()) as Array<{
    link?: string;
    date?: string;
    title?: { rendered?: string };
  }>;
  return posts
    .filter((p) => p.link && p.title?.rendered)
    .map((p) => ({
      title: decodeEntities(p.title!.rendered!),
      url: p.link!,
      source: "Cascadia Daily News",
      date: p.date ?? "",
    }));
}

export async function getNews(kv: KVNamespace): Promise<NewsItem[]> {
  let cached: NewsCache | null = null;
  try {
    cached = await kv.get<NewsCache>(NEWS_CACHE_KEY, "json");
  } catch {
    cached = null;
  }
  if (cached && isFresh(cached) && cached.items.length > 0) return cached.items;

  try {
    const items = await fetchFeed();
    if (items.length > 0) {
      const payload: NewsCache = { fetchedAt: new Date().toISOString(), items };
      await kv.put(NEWS_CACHE_KEY, JSON.stringify(payload));
      return items;
    }
  } catch {
    // fall through to stale cache / fallback
  }
  return cached && cached.items.length > 0 ? cached.items : FALLBACK_NEWS;
}
