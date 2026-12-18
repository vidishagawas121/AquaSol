import slugify from 'slugify';
import Blog from '../models/Blog.js';

const formatDisplayDate = (dateInput = new Date()) => {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) {
    return new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

const estimateReadTime = (content = '') => {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
};

const ensureUniqueSlug = async (baseInput, excludeId = null) => {
  const baseSlug =
    slugify(baseInput || 'solar-article', { lower: true, strict: true }) || 'solar-article';
  let candidate = baseSlug;
  let counter = 1;

  while (true) {
    const query = { slug: candidate };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const existing = await Blog.findOne(query).select('_id');
    if (!existing) return candidate;
    candidate = `${baseSlug}-${counter++}`;
  }
};

const normalizeBlogPayload = (body, existingBlog = null) => {
  const payload = { ...body };

  if (body.coverImage !== undefined || body.featuredImage !== undefined) {
    const img = (body.coverImage ?? body.featuredImage ?? '').trim();
    payload.coverImage = img;
    payload.featuredImage = img;
  }

  if (typeof body.tags === 'string') {
    payload.tags = body.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  } else if (Array.isArray(body.tags)) {
    payload.tags = body.tags.map((t) => String(t).trim()).filter(Boolean);
  }

  if (payload.readTimeMinutes !== undefined) {
    const parsed = Number(payload.readTimeMinutes);
    payload.readTimeMinutes = Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : estimateReadTime(payload.content || existingBlog?.content);
  } else if (!existingBlog && payload.content) {
    payload.readTimeMinutes = estimateReadTime(payload.content);
  }

  if (!payload.date && !existingBlog) {
    payload.date = formatDisplayDate(payload.publishedAt || new Date());
  }

  return payload;
};

export const getBlogs = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const filter = { isPublished: true };
    if (category && category !== 'All') filter.category = category;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { summary: { $regex: search, $options: 'i' } },
        { tags: { $elemMatch: { $regex: search, $options: 'i' } } },
      ];
    }

    const blogs = await Blog.find(filter).sort({ isFeatured: -1, publishedAt: -1, createdAt: -1 });
    res.json({ success: true, count: blogs.length, blogs });
  } catch (error) {
    next(error);
  }
};

export const getAllBlogsAdmin = async (req, res, next) => {
  try {
    const blogs = await Blog.find({}).sort({ isFeatured: -1, updatedAt: -1, createdAt: -1 });
    res.json({ success: true, count: blogs.length, blogs });
  } catch (error) {
    next(error);
  }
};

export const getBlogBySlug = async (req, res, next) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug, isPublished: true });
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }
    const recentBlogs = await Blog.find({ _id: { $ne: blog._id }, isPublished: true })
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(3);
    res.json({ success: true, blog, recentBlogs });
  } catch (error) {
    next(error);
  }
};

export const createBlog = async (req, res, next) => {
  try {
    const payload = normalizeBlogPayload(req.body);
    payload.slug = await ensureUniqueSlug(payload.slug || payload.title);

    if (payload.isFeatured) {
      await Blog.updateMany({ isFeatured: true }, { $set: { isFeatured: false } });
    }

    const blog = await Blog.create(payload);
    res.status(201).json({ success: true, blog });
  } catch (error) {
    next(error);
  }
};

export const updateBlog = async (req, res, next) => {
  try {
    const existing = await Blog.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Blog article not found' });
    }

    const payload = normalizeBlogPayload(req.body, existing);

    if (payload.slug !== undefined && payload.slug.trim()) {
      payload.slug = await ensureUniqueSlug(payload.slug, existing._id);
    } else if (payload.title && !existing.slug) {
      payload.slug = await ensureUniqueSlug(payload.title, existing._id);
    } else {
      delete payload.slug;
    }

    if (payload.isFeatured === true) {
      await Blog.updateMany({ _id: { $ne: existing._id }, isFeatured: true }, { $set: { isFeatured: false } });
    }

    const blog = await Blog.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, blog });
  } catch (error) {
    next(error);
  }
};

export const deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog article not found' });
    }
    res.json({ success: true, message: 'Article removed' });
  } catch (error) {
    next(error);
  }
};
