// app/sitemap.ts
import type { MetadataRoute } from 'next'
import { site } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/students', '/jobs', '/book', '/achievements', '/about']
  return pages.map((p) => ({
    url: `${site.url}${p}`,
    changeFrequency: p === '' ? 'weekly' : 'monthly',
    priority: p === '' ? 1 : 0.7,
  }))
}