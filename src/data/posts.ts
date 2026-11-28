export interface Post {
  slug: string
  title: string
  excerpt: string
  /** ISO date, e.g. 2026-11-27 */
  date: string
  category: string
  /** Where the full article lives (own CMS, Marketing-app blog, etc.). */
  url: string
}

/**
 * Add articles here and the Blog page lists them, newest first.
 * Left empty on purpose: no placeholder articles are shipped.
 */
export const POSTS: Post[] = []
