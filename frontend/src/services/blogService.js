import api from './api';
import { blogs as staticBlogs } from '../data/blogs';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export const BLOG_CATEGORIES = [
  'Government Schemes & Subsidies',
  'Maintenance & Servicing',
  'Product Guide',
  'Technical & Regulations',
  'Commercial Solar',
  'Solar PV Guides',
  'Solar Water Heater Tips',
  'Energy Conservation',
  'Company & Industry News',
];

export const PRESET_BLOG_IMAGES = [
  { label: 'PM Surya Ghar Rooftop Solar', url: '/images/blogs/blog_pm_surya_ghar.jpg' },
  { label: 'Solar Water Heater Servicing', url: '/images/blogs/blog_solar_water_heater.jpg' },
  { label: 'Heat Pump System', url: '/images/blogs/blog_heat_pump.jpg' },
  { label: 'MSEDCL Net Metering', url: '/images/blogs/blog_net_metering.jpg' },
  { label: 'Commercial & Industrial Solar', url: '/images/blogs/blog_commercial_solar.jpg' },
];

export const resolveBlogImageUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }

  if (trimmed.startsWith('/api/') || trimmed.startsWith('/uploads/')) {
    return API_BASE_URL ? `${API_BASE_URL}${trimmed}` : trimmed;
  }

  return trimmed;
};

export const formatBlogDate = (dateStr, publishedAt) => {
  if (dateStr && String(dateStr).trim()) return String(dateStr).trim();
  if (publishedAt) {
    const d = new Date(publishedAt);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    }
  }
  return new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

export const normalizeBlog = (blog) => {
  if (!blog) return null;
  const rawCover = blog.coverImage || blog.featuredImage || '';
  return {
    ...blog,
    id: blog._id || blog.id || blog.slug,
    _id: blog._id || blog.id,
    coverImage: resolveBlogImageUrl(rawCover),
    rawCoverImage: rawCover,
    date: formatBlogDate(blog.date, blog.publishedAt),
    readTimeMinutes: Number(blog.readTimeMinutes) || 4,
    author: blog.author || 'Aquasol Technical Team',
    tags: Array.isArray(blog.tags) ? blog.tags : [],
    isPublished: blog.isPublished !== false,
    isFeatured: Boolean(blog.isFeatured),
  };
};

export const fetchPublicBlogs = async () => {
  try {
    const { data } = await api.get('/blogs');
    if (data?.success && Array.isArray(data.blogs)) {
      return data.blogs.map(normalizeBlog);
    }
    return staticBlogs.map(normalizeBlog);
  } catch {
    return staticBlogs.map(normalizeBlog);
  }
};

export const fetchPublicBlogBySlug = async (slug) => {
  try {
    const { data } = await api.get(`/blogs/${encodeURIComponent(slug)}`);
    if (data?.success && data.blog) {
      return {
        blog: normalizeBlog(data.blog),
        recentBlogs: Array.isArray(data.recentBlogs) ? data.recentBlogs.map(normalizeBlog) : [],
      };
    }
  } catch {
    // Fall back to static blogs when API is unreachable or article is static-only
  }

  const normalizedStatic = staticBlogs.map(normalizeBlog);
  const found = normalizedStatic.find((b) => b.slug === slug) || null;
  if (!found) {
    return { blog: null, recentBlogs: normalizedStatic.slice(0, 3) };
  }
  return {
    blog: found,
    recentBlogs: normalizedStatic.filter((b) => b.slug !== found.slug).slice(0, 3),
  };
};
