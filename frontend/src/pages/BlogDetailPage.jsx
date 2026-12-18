import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, Tag, ChevronRight, User, Calendar, BookOpen, ArrowLeft } from 'lucide-react';
import { blogs as staticBlogs } from '../data';
import { fetchPublicBlogBySlug, normalizeBlog } from '../services/blogService';
import BlogContentRenderer from '../components/BlogContentRenderer';
import QuoteModal from '../components/QuoteModal';
import SEO from '../components/SEO';

const BlogDetailPage = () => {
  const { slug } = useParams();
  const [quoteOpen, setQuoteOpen] = useState(false);

  const staticNormalized = staticBlogs.map(normalizeBlog);
  const initialMatch = staticNormalized.find((b) => b.slug === slug) || staticNormalized[0];

  const [blog, setBlog] = useState(initialMatch);
  const [relatedBlogs, setRelatedBlogs] = useState(() =>
    staticNormalized.filter((b) => b.id !== initialMatch?.id).slice(0, 3)
  );
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    setNotFound(false);

    fetchPublicBlogBySlug(slug).then(({ blog: fetchedBlog, recentBlogs }) => {
      if (!active) return;
      if (fetchedBlog) {
        setBlog(fetchedBlog);
        setRelatedBlogs(recentBlogs || []);
      } else {
        setNotFound(true);
      }
    });

    return () => {
      active = false;
    };
  }, [slug]);

  if (notFound || !blog) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-16 space-y-4">
        <BookOpen className="w-12 h-12 text-slate-300" />
        <h1 className="text-2xl font-extrabold text-slate-900">Article Not Found</h1>
        <p className="text-sm text-slate-500 max-w-md">
          This solar guide may have been removed or renamed. Explore our latest articles below.
        </p>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-blue-600 text-white text-xs font-bold hover:bg-brand-blue-700 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Blogs</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-16">
      <SEO
        title={`${blog.title} | Aquasol Energy`}
        description={blog.summary}
        keywords={blog.tags?.join(', ') || 'solar blog, Pune solar'}
        canonical={`https://aquasolenergy.in/blog/${blog.slug}`}
      />

      {/* Header Banner */}
      <section className="bg-gradient-to-b from-slate-900 via-brand-blue-950 to-slate-900 text-white py-12 sm:py-16 px-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-xs text-slate-400 flex-wrap">
            <Link to="/" className="hover:text-white transition">Home</Link>
            <span>/</span>
            <Link to="/blog" className="hover:text-white transition">Blog &amp; Guides</Link>
            <span>/</span>
            <span className="text-brand-amber-400 line-clamp-1">{blog.title}</span>
          </div>

          <div className="pt-2">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-brand-amber-500/20 text-brand-amber-400 border border-brand-amber-500/30">
              {blog.category}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-snug">
            {blog.title}
          </h1>

          <div className="flex items-center gap-4 text-xs text-slate-300 pt-2 flex-wrap">
            <span className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-brand-amber-400" />
              <span>{blog.author}</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{blog.date}</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              <span>{blog.readTimeMinutes} min read</span>
            </span>
          </div>
        </div>
      </section>

      {/* Main Content Article */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <article className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-100 shadow-xl space-y-6">
          {/* Cover Image */}
          {blog.coverImage && (
            <div className="rounded-2xl overflow-hidden max-h-[400px] bg-slate-950">
              <img
                src={blog.coverImage}
                alt={blog.title}
                className="w-full h-full object-cover max-h-[400px]"
              />
            </div>
          )}

          {/* Quick Summary Box */}
          <div className="p-4 sm:p-5 bg-brand-blue-50 border-l-4 border-brand-blue-600 rounded-r-2xl text-xs sm:text-sm text-brand-blue-950 font-medium leading-relaxed">
            <p className="font-bold text-brand-blue-900 mb-1 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-brand-blue-600" />
              <span>Article Overview &amp; Key Takeaways:</span>
            </p>
            <p>{blog.summary}</p>
          </div>

          {/* Formatted Content (including inline pictures) */}
          <BlogContentRenderer content={blog.content} />

          {/* Tags */}
          {blog.tags?.length > 0 && (
            <div className="pt-6 border-t border-slate-100 flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5" /> Tags:
              </span>
              {blog.tags.map((tag, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg transition"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Share / Back Link */}
          <div className="pt-4 flex items-center justify-between border-t border-slate-100 text-xs">
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 font-bold text-brand-blue-600 hover:text-brand-blue-800 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to all guides</span>
            </Link>

            <span className="text-slate-400">
              Published by Aquasol Energy Engineering
            </span>
          </div>
        </article>

        {/* CTA Consultation Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1.5 text-center sm:text-left">
            <h4 className="text-lg font-bold text-white">Have Questions About This Topic?</h4>
            <p className="text-xs text-slate-300">
              Talk with Aquasol Energy’s certified Pune engineers for a customized solution.
            </p>
          </div>
          <button
            onClick={() => setQuoteOpen(true)}
            className="px-6 py-3 bg-brand-amber-500 hover:bg-brand-amber-400 text-slate-950 font-bold text-xs sm:text-sm rounded-xl shadow-lg transition shrink-0 cursor-pointer"
          >
            Ask a Solar Expert
          </button>
        </div>

        {/* Related Articles */}
        {relatedBlogs.length > 0 && (
          <div className="space-y-6 pt-4">
            <h3 className="text-xl font-bold text-slate-900">
              Related Guides &amp; Articles
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              {relatedBlogs.map((rel) => (
                <article
                  key={rel.id}
                  className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                >
                  <div className="h-32 bg-slate-100 overflow-hidden">
                    {rel.coverImage ? (
                      <img
                        src={rel.coverImage}
                        alt={rel.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-900 text-brand-amber-400">
                        <BookOpen className="w-7 h-7 opacity-60" />
                      </div>
                    )}
                  </div>
                  <div className="p-4 space-y-2 flex-grow flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-brand-blue-600 uppercase">
                        {rel.category}
                      </span>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2 mt-1">
                        <Link to={`/blog/${rel.slug}`} className="hover:text-brand-blue-600">
                          {rel.title}
                        </Link>
                      </h4>
                    </div>

                    <Link
                      to={`/blog/${rel.slug}`}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-amber-500 hover:text-brand-amber-600 pt-2"
                    >
                      <span>Read Guide</span>
                      <ChevronRight className="w-3 h-3" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      <QuoteModal
        isOpen={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        defaultProduct="General Consultation"
        source={`Blog Guide: ${blog.title}`}
      />
    </div>
  );
};

export default BlogDetailPage;
