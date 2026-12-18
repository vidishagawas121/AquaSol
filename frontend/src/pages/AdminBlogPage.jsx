import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Lock,
  User,
  Eye,
  EyeOff,
  LogOut,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  Search,
  Image as ImageIcon,
  Upload,
  Star,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  ArrowLeft,
  Save,
  X,
  FileText,
  Sparkles,
  Heading2,
  Heading3,
  Bold,
  List,
  ListOrdered,
  Calculator,
  Globe,
  EyeIcon,
} from 'lucide-react';
import api from '../services/api';
import {
  BLOG_CATEGORIES,
  PRESET_BLOG_IMAGES,
  resolveBlogImageUrl,
  normalizeBlog,
} from '../services/blogService';
import BlogContentRenderer from '../components/BlogContentRenderer';
import aquaLogo from '../assets/aqua_sol_logo.png';

const slugifyTitle = (text = '') =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const createEmptyDraft = () => ({
  _id: null,
  title: '',
  slug: '',
  category: 'Government Schemes & Subsidies',
  customCategory: '',
  author: 'Aquasol Technical Team',
  date: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
  readTimeMinutes: 4,
  coverImage: '',
  summary: '',
  content: '',
  tagsText: '',
  isPublished: true,
  isFeatured: false,
});

const AdminBlogPage = () => {
  // Auth state
  const [authChecking, setAuthChecking] = useState(true);
  const [user, setUser] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Blogs list state
  const [blogs, setBlogs] = useState([]);
  const [blogsLoading, setBlogsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All'); // All | Published | Drafts

  // Toast / feedback banner
  const [feedback, setFeedback] = useState(null); // { type: 'success'|'error', message }

  // Editor state
  const [editingBlog, setEditingBlog] = useState(null); // null = list view, object = editor view
  const [slugTouched, setSlugTouched] = useState(false);
  const [editorTab, setEditorTab] = useState('write'); // 'write' | 'preview'
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Image picker modal (used for both Cover Image and Insert Inline Image)
  const [imagePickerMode, setImagePickerMode] = useState(null); // null | 'cover' | 'inline'
  const [uploadedMedia, setUploadedMedia] = useState([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [inlineCaption, setInlineCaption] = useState('');
  const [inlineCustomUrl, setInlineCustomUrl] = useState('');
  const [uploadingInline, setUploadingInline] = useState(false);

  const contentTextareaRef = useRef(null);
  const coverFileInputRef = useRef(null);
  const inlineFileInputRef = useRef(null);

  const showToast = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => {
      setFeedback((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  };

  // Verify existing JWT on mount
  useEffect(() => {
    const token = localStorage.getItem('aquasol_token');
    if (!token) {
      setAuthChecking(false);
      return;
    }

    api
      .get('/auth/me')
      .then((res) => {
        if (res.data?.success && res.data.user) {
          setUser(res.data.user);
        } else {
          localStorage.removeItem('aquasol_token');
        }
      })
      .catch(() => {
        localStorage.removeItem('aquasol_token');
      })
      .finally(() => {
        setAuthChecking(false);
      });
  }, []);

  // Load blogs when authenticated
  const loadAdminBlogs = async () => {
    setBlogsLoading(true);
    try {
      const { data } = await api.get('/blogs/admin/all');
      if (data?.success && Array.isArray(data.blogs)) {
        setBlogs(data.blogs.map(normalizeBlog));
      }
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to load blogs from server.');
    } finally {
      setBlogsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadAdminBlogs();
    }
  }, [user]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const { data } = await api.post('/auth/login', {
        username: username.trim(),
        password,
      });
      if (data?.success && data.token) {
        localStorage.setItem('aquasol_token', data.token);
        setUser(data.user);
        setPassword('');
      } else {
        setLoginError('Login failed. Please check your credentials.');
      }
    } catch (err) {
      setLoginError(
        err.response?.data?.message ||
          'Unable to sign in. Verify username, password, and server connection.'
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('aquasol_token');
    setUser(null);
    setEditingBlog(null);
    setBlogs([]);
  };

  const openCreateEditor = () => {
    setEditingBlog(createEmptyDraft());
    setSlugTouched(false);
    setEditorTab('write');
  };

  const openEditEditor = (blog) => {
    const isStandardCat = BLOG_CATEGORIES.includes(blog.category);
    setEditingBlog({
      _id: blog._id || blog.id,
      title: blog.title || '',
      slug: blog.slug || '',
      category: isStandardCat ? blog.category : '__custom__',
      customCategory: isStandardCat ? '' : blog.category || '',
      author: blog.author || 'Aquasol Technical Team',
      date: blog.date || '',
      readTimeMinutes: blog.readTimeMinutes || 4,
      coverImage: blog.rawCoverImage || blog.coverImage || '',
      summary: blog.summary || '',
      content: blog.content || '',
      tagsText: Array.isArray(blog.tags) ? blog.tags.join(', ') : '',
      isPublished: blog.isPublished !== false,
      isFeatured: Boolean(blog.isFeatured),
    });
    setSlugTouched(true);
    setEditorTab('write');
  };

  const compressImageIfNeeded = (file) =>
    new Promise((resolve) => {
      // Skip SVG, GIF (keep animation), or already-small files (< 350 KB)
      if (
        !file ||
        !file.type?.startsWith('image/') ||
        file.type === 'image/svg+xml' ||
        file.type === 'image/gif' ||
        file.size <= 350 * 1024
      ) {
        resolve(file);
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const maxDim = 1600;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        const outType = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
        const outExt = outType === 'image/webp' ? '.webp' : '.jpg';
        canvas.toBlob(
          (blob) => {
            if (!blob || blob.size >= file.size) {
              resolve(file);
              return;
            }
            const baseName = file.name.replace(/\.[^.]+$/, '') || 'blog-image';
            resolve(new File([blob], `${baseName}${outExt}`, { type: outType }));
          },
          outType,
          0.84
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      };
      img.src = objectUrl;
    });

  const uploadImageFile = async (file) => {
    const preparedFile = await compressImageIfNeeded(file);
    const formData = new FormData();
    formData.append('file', preparedFile);
    const { data } = await api.post('/uploads', formData, {
      timeout: 60000,
    });
    if (!data?.success || !data.url) {
      throw new Error(data?.message || 'Image upload failed');
    }
    return data.url;
  };

  const handleCoverFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingCover(true);
    try {
      const url = await uploadImageFile(file);
      setEditingBlog((prev) => ({ ...prev, coverImage: url }));
      showToast('success', 'Cover picture uploaded successfully.');
    } catch (err) {
      showToast('error', err.response?.data?.message || err.message || 'Cover upload failed.');
    } finally {
      setUploadingCover(false);
    }
  };

  const openImagePicker = async (mode) => {
    setImagePickerMode(mode);
    setInlineCaption('');
    setInlineCustomUrl('');
    setMediaLoading(true);
    try {
      const { data } = await api.get('/uploads/media');
      if (data?.success && Array.isArray(data.media)) {
        setUploadedMedia(data.media);
      }
    } catch {
      setUploadedMedia([]);
    } finally {
      setMediaLoading(false);
    }
  };

  const insertTextAtCursor = (snippet, wrapSelection = false) => {
    const textarea = contentTextareaRef.current;
    const current = editingBlog?.content || '';

    if (!textarea) {
      setEditingBlog((prev) => ({ ...prev, content: `${current}\n${snippet}`.trimStart() }));
      return;
    }

    const start = textarea.selectionStart ?? current.length;
    const end = textarea.selectionEnd ?? current.length;
    const selected = current.slice(start, end);

    let inserted = snippet;
    if (wrapSelection && selected) {
      inserted = snippet.replace('TEXT', selected);
    } else if (wrapSelection) {
      inserted = snippet.replace('TEXT', 'highlighted text');
    }

    const updated = current.slice(0, start) + inserted + current.slice(end);
    setEditingBlog((prev) => ({ ...prev, content: updated }));

    requestAnimationFrame(() => {
      textarea.focus();
      const cursorPos = start + inserted.length;
      textarea.setSelectionRange(cursorPos, cursorPos);
    });
  };

  const handleSelectPickerImage = (url) => {
    if (imagePickerMode === 'cover') {
      setEditingBlog((prev) => ({ ...prev, coverImage: url }));
      setImagePickerMode(null);
      showToast('success', 'Cover picture updated.');
      return;
    }

    if (imagePickerMode === 'inline') {
      const caption = inlineCaption.trim() || 'Aquasol Energy Solar Installation';
      const markdownSnippet = `\n![${caption}](${url})\n`;
      insertTextAtCursor(markdownSnippet);
      setImagePickerMode(null);
      showToast('success', 'Picture inserted into blog content.');
    }
  };

  const handleInlineFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingInline(true);
    try {
      const url = await uploadImageFile(file);
      handleSelectPickerImage(url);
    } catch (err) {
      showToast('error', err.response?.data?.message || err.message || 'Image upload failed.');
    } finally {
      setUploadingInline(false);
    }
  };

  const handleSaveBlog = async (e) => {
    e.preventDefault();
    if (!editingBlog) return;

    const finalCategory =
      editingBlog.category === '__custom__'
        ? editingBlog.customCategory.trim() || 'Solar PV Guides'
        : editingBlog.category;

    if (!editingBlog.title.trim() || !editingBlog.summary.trim() || !editingBlog.content.trim()) {
      showToast('error', 'Title, Summary, and Article Content are all required.');
      return;
    }

    const payload = {
      title: editingBlog.title.trim(),
      slug: (editingBlog.slug || slugifyTitle(editingBlog.title)).trim(),
      category: finalCategory,
      author: editingBlog.author.trim() || 'Aquasol Technical Team',
      date:
        editingBlog.date.trim() ||
        new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      readTimeMinutes: Number(editingBlog.readTimeMinutes) || 4,
      coverImage: editingBlog.coverImage.trim(),
      featuredImage: editingBlog.coverImage.trim(),
      summary: editingBlog.summary.trim(),
      content: editingBlog.content,
      tags: editingBlog.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      isPublished: Boolean(editingBlog.isPublished),
      isFeatured: Boolean(editingBlog.isFeatured),
    };

    setSaving(true);
    try {
      if (editingBlog._id) {
        await api.put(`/blogs/${editingBlog._id}`, payload);
        showToast('success', 'Blog article updated and live on the website.');
      } else {
        await api.post('/blogs', payload);
        showToast('success', 'New blog article created and published.');
      }
      setEditingBlog(null);
      await loadAdminBlogs();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to save blog article.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggle = async (blog, field) => {
    try {
      const nextVal = !blog[field];
      await api.put(`/blogs/${blog._id}`, { [field]: nextVal });
      showToast(
        'success',
        field === 'isPublished'
          ? nextVal
            ? 'Article published.'
            : 'Article moved to drafts.'
          : nextVal
            ? 'Marked as Featured Guide.'
            : 'Removed from Featured Guide.'
      );
      await loadAdminBlogs();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Could not update article.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/blogs/${deleteTarget._id}`);
      showToast('success', `Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await loadAdminBlogs();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to delete blog article.');
    } finally {
      setDeleting(false);
    }
  };

  // Filtered list
  const filteredBlogs = blogs.filter((b) => {
    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Published' && b.isPublished) ||
      (statusFilter === 'Drafts' && !b.isPublished);
    const q = searchTerm.toLowerCase();
    const matchesQuery =
      !q ||
      b.title.toLowerCase().includes(q) ||
      b.category?.toLowerCase().includes(q) ||
      b.author?.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  // 1. Loading check
  if (authChecking) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-300 gap-3">
        <div className="w-8 h-8 border-2 border-brand-amber-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold tracking-wide">Checking Admin Session...</p>
      </div>
    );
  }

  // 2. Admin Login View
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-brand-blue-950 to-slate-900 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 p-7 sm:p-9 space-y-6">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center justify-center bg-slate-50 border border-slate-100 px-4 py-2 rounded-2xl">
              <img src={aquaLogo} alt="Aquasol Energy" className="h-9 w-auto object-contain" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-brand-amber-500/15 text-brand-amber-700 border border-brand-amber-500/30">
                <Lock className="w-3 h-3" /> Blog Admin Control
              </span>
              <h1 className="text-2xl font-extrabold text-slate-900 mt-2">
                Sign In to Blog Manager
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Authorized access to create, edit, and manage website blog posts &amp; pictures.
              </p>
            </div>
          </div>

          {loginError && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-username" className="block text-xs font-bold text-slate-700">
                Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-username"
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter admin username"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-xs font-bold text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 disabled:opacity-60 text-white font-bold text-sm shadow-lg shadow-brand-blue-600/20 transition cursor-pointer"
            >
              {loginLoading ? 'Signing In...' : 'Open Blog Admin Panel'}
            </button>
          </form>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-brand-blue-600 font-semibold">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Website</span>
            </Link>
            <Link to="/blog" className="hover:text-brand-blue-600 font-semibold">
              View Public Blogs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Authenticated Blog Admin Workspace
  const publishedCount = blogs.filter((b) => b.isPublished).length;
  const draftCount = blogs.length - publishedCount;
  const featuredBlog = blogs.find((b) => b.isFeatured);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      {/* Admin Header */}
      <header className="sticky top-0 z-30 bg-slate-950 text-white border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/" className="bg-white px-2.5 py-1 rounded-lg shrink-0">
              <img src={aquaLogo} alt="Aquasol Energy" className="h-7 w-auto object-contain" />
            </Link>
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold tracking-tight">Blog Content Admin</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-brand-amber-500/20 text-brand-amber-400 border border-brand-amber-500/30">
                  Blogs Only
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Signed in as <span className="text-slate-200 font-semibold">{user.username || user.email}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/blog"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold transition"
            >
              <Globe className="w-3.5 h-3.5 text-brand-amber-400" />
              <span className="hidden xs:inline">Live Blogs</span>
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Website</span>
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 text-xs font-bold transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Feedback Banner */}
      {feedback && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div
            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border text-xs sm:text-sm font-semibold shadow-sm ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="p-1 hover:opacity-70">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {editingBlog ? (
          /* ================= BLOG EDITOR VIEW ================= */
          <form onSubmit={handleSaveBlog} className="space-y-6">
            {/* Editor Top Action Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setEditingBlog(null)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
                  title="Back to blog list"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    {editingBlog._id ? 'Edit Blog Article' : 'Create New Blog Article'}
                  </h1>
                  <p className="text-xs text-slate-500">
                    Matches your website blog layout — edit cover picture, formatted sections, and inline images.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => setEditingBlog(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 disabled:opacity-60 text-white text-xs font-bold shadow-md transition cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : editingBlog._id ? 'Save Changes' : 'Publish Article'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Main Article Fields & Content */}
              <div className="lg:col-span-8 space-y-6">
                {/* Title, Slug, Summary */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-sm">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Blog Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingBlog.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditingBlog((prev) => ({
                          ...prev,
                          title: val,
                          slug: !slugTouched ? slugifyTitle(val) : prev.slug,
                        }));
                      }}
                      placeholder="e.g. PM Surya Ghar Muft Bijli Yojana: Complete Guide..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      URL Slug
                    </label>
                    <div className="flex items-center rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
                      <span className="px-3 py-2 text-xs text-slate-500 border-r border-slate-200 font-mono">
                        /blog/
                      </span>
                      <input
                        type="text"
                        value={editingBlog.slug}
                        onChange={(e) => {
                          setSlugTouched(true);
                          setEditingBlog((prev) => ({ ...prev, slug: e.target.value }));
                        }}
                        placeholder="auto-generated-from-title"
                        className="w-full px-3 py-2 bg-white text-xs font-mono text-slate-800 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Article Overview / Summary *
                      <span className="font-normal text-slate-400 ml-1">
                        (Shown on blog cards &amp; the blue key takeaways box)
                      </span>
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={editingBlog.summary}
                      onChange={(e) =>
                        setEditingBlog((prev) => ({ ...prev, summary: e.target.value }))
                      }
                      placeholder="Short 2-3 sentence overview of what readers will learn..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
                    />
                  </div>
                </div>

                {/* Article Content Editor + Live Preview */}
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                  <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-brand-blue-600" />
                      <span className="text-xs sm:text-sm font-extrabold text-slate-800">
                        Article Content &amp; In-Article Pictures
                      </span>
                    </div>

                    {/* Write / Live Preview Tabs */}
                    <div className="inline-flex rounded-xl bg-slate-200/70 p-1">
                      <button
                        type="button"
                        onClick={() => setEditorTab('write')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                          editorTab === 'write'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Write
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditorTab('preview')}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                          editorTab === 'preview'
                            ? 'bg-white text-brand-blue-700 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <EyeIcon className="w-3.5 h-3.5" />
                        <span>Live Preview</span>
                      </button>
                    </div>
                  </div>

                  {editorTab === 'write' ? (
                    <div>
                      {/* Formatting Toolbar */}
                      <div className="px-4 py-2.5 bg-white border-b border-slate-200 flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => insertTextAtCursor('\n## Section Title\n')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition cursor-pointer"
                          title="Insert Heading 2"
                        >
                          <Heading2 className="w-3.5 h-3.5" />
                          <span>H2</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => insertTextAtCursor('\n### Subsection Heading\n')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition cursor-pointer"
                          title="Insert Heading 3 (amber bar)"
                        >
                          <Heading3 className="w-3.5 h-3.5" />
                          <span>H3</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => insertTextAtCursor('**TEXT**', true)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition cursor-pointer"
                          title="Bold selected text"
                        >
                          <Bold className="w-3.5 h-3.5" />
                          <span>Bold</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => insertTextAtCursor('\n* **Key Point**: Describe detail here')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition cursor-pointer"
                          title="Insert checkmark bullet"
                        >
                          <List className="w-3.5 h-3.5" />
                          <span>Bullet</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            insertTextAtCursor('\n1. **Step Title**: Explain step details here')
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition cursor-pointer"
                          title="Insert numbered step card"
                        >
                          <ListOrdered className="w-3.5 h-3.5" />
                          <span>Step Card</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => insertTextAtCursor('\n$$Billed Units = Imported - Exported$$\n')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition cursor-pointer"
                          title="Insert formula highlight box"
                        >
                          <Calculator className="w-3.5 h-3.5" />
                          <span>Formula</span>
                        </button>

                        <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block" />

                        <button
                          type="button"
                          onClick={() => openImagePicker('inline')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-amber-500/15 hover:bg-brand-amber-500/25 text-brand-amber-800 border border-brand-amber-500/30 text-[11px] font-bold transition cursor-pointer"
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>Insert Picture</span>
                        </button>
                      </div>

                      <div className="p-4">
                        <textarea
                          ref={contentTextareaRef}
                          rows={16}
                          required
                          value={editingBlog.content}
                          onChange={(e) =>
                            setEditingBlog((prev) => ({ ...prev, content: e.target.value }))
                          }
                          placeholder={`Write your article using the toolbar above...\n\n### Example Subheading\n* **Key Benefit**: Bullet with checkmark icon\n1. **Step 1**: Numbered step card\n![Solar Installation Photo](/images/blogs/blog_pm_surya_ghar.jpg)`}
                          className="w-full px-3.5 py-3 rounded-xl border border-slate-200 text-xs sm:text-sm font-mono text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
                        />
                        <p className="text-[11px] text-slate-400 mt-2">
                          Supports <code>##</code> / <code>###</code> headings, <code>**bold**</code>,{' '}
                          <code>* bullets</code>, <code>1. numbered steps</code>,{' '}
                          <code>$$formulas$$</code>, and <code>![Caption](image-url)</code> pictures.
                        </p>
                      </div>
                    </div>
                  ) : (
                    /* Live Website Preview */
                    <div className="p-6 sm:p-8 space-y-6 bg-white">
                      {editingBlog.coverImage && (
                        <div className="rounded-2xl overflow-hidden max-h-[340px] bg-slate-950">
                          <img
                            src={resolveBlogImageUrl(editingBlog.coverImage)}
                            alt={editingBlog.title || 'Preview'}
                            className="w-full h-full object-cover max-h-[340px]"
                          />
                        </div>
                      )}

                      <div className="space-y-2">
                        <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-bold bg-brand-amber-500/20 text-brand-amber-800">
                          {editingBlog.category === '__custom__'
                            ? editingBlog.customCategory || 'Category'
                            : editingBlog.category}
                        </span>
                        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                          {editingBlog.title || 'Untitled Blog Article'}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {editingBlog.author} • {editingBlog.date} • {editingBlog.readTimeMinutes} min read
                        </p>
                      </div>

                      {editingBlog.summary && (
                        <div className="p-4 bg-brand-blue-50 border-l-4 border-brand-blue-600 rounded-r-2xl text-xs sm:text-sm text-brand-blue-950 font-medium">
                          <p className="font-bold text-brand-blue-900 mb-1">
                            Article Overview &amp; Key Takeaways:
                          </p>
                          <p>{editingBlog.summary}</p>
                        </div>
                      )}

                      <BlogContentRenderer content={editingBlog.content} />
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Cover Image, Category, Publishing & Metadata */}
              <div className="lg:col-span-4 space-y-6">
                {/* Cover Picture Control */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-brand-amber-500" />
                      <span>Cover Picture</span>
                    </h3>
                    {editingBlog.coverImage && (
                      <button
                        type="button"
                        onClick={() => setEditingBlog((prev) => ({ ...prev, coverImage: '' }))}
                        className="text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  {/* Preview box */}
                  <div className="relative h-44 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center">
                    {editingBlog.coverImage ? (
                      <img
                        src={resolveBlogImageUrl(editingBlog.coverImage)}
                        alt="Blog cover preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center px-4 text-slate-400 space-y-1.5">
                        <ImageIcon className="w-8 h-8 mx-auto opacity-60" />
                        <p className="text-xs font-medium">No cover picture selected</p>
                      </div>
                    )}
                    {uploadingCover && (
                      <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center text-white text-xs font-bold">
                        Uploading image...
                      </div>
                    )}
                  </div>

                  <input
                    ref={coverFileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleCoverFileChange}
                    className="hidden"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={uploadingCover}
                      onClick={() => coverFileInputRef.current?.click()}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-brand-blue-50 hover:bg-brand-blue-100 text-brand-blue-700 border border-brand-blue-200 text-xs font-bold transition cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openImagePicker('cover')}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-brand-amber-500" />
                      <span>Image Library</span>
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Or Image URL
                    </label>
                    <input
                      type="text"
                      value={editingBlog.coverImage}
                      onChange={(e) =>
                        setEditingBlog((prev) => ({ ...prev, coverImage: e.target.value }))
                      }
                      placeholder="/images/blogs/... or https://..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
                    />
                  </div>
                </div>

                {/* Publishing & Metadata */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Article Settings &amp; Metadata
                  </h3>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                    <select
                      value={editingBlog.category}
                      onChange={(e) =>
                        setEditingBlog((prev) => ({ ...prev, category: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
                    >
                      {BLOG_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                      <option value="__custom__">+ Custom Category...</option>
                    </select>
                  </div>

                  {editingBlog.category === '__custom__' && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Custom Category Name
                      </label>
                      <input
                        type="text"
                        value={editingBlog.customCategory}
                        onChange={(e) =>
                          setEditingBlog((prev) => ({ ...prev, customCategory: e.target.value }))
                        }
                        placeholder="Enter category name"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Author</label>
                    <input
                      type="text"
                      value={editingBlog.author}
                      onChange={(e) =>
                        setEditingBlog((prev) => ({ ...prev, author: e.target.value }))
                      }
                      placeholder="Aquasol Technical Team"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Display Date
                      </label>
                      <input
                        type="text"
                        value={editingBlog.date}
                        onChange={(e) =>
                          setEditingBlog((prev) => ({ ...prev, date: e.target.value }))
                        }
                        placeholder="December 2026"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Read Time (min)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="60"
                        value={editingBlog.readTimeMinutes}
                        onChange={(e) =>
                          setEditingBlog((prev) => ({ ...prev, readTimeMinutes: e.target.value }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Tags <span className="font-normal text-slate-400">(comma-separated)</span>
                    </label>
                    <input
                      type="text"
                      value={editingBlog.tagsText}
                      onChange={(e) =>
                        setEditingBlog((prev) => ({ ...prev, tagsText: e.target.value }))
                      }
                      placeholder="PM Surya Ghar, Pune Solar, MSEDCL"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
                    />
                  </div>

                  <div className="pt-2 border-t border-slate-100 space-y-2.5">
                    <label className="flex items-center justify-between gap-3 cursor-pointer p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 transition">
                      <div>
                        <span className="block text-xs font-bold text-slate-800">
                          Published on Website
                        </span>
                        <span className="block text-[11px] text-slate-500">
                          Uncheck to save as hidden draft
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={editingBlog.isPublished}
                        onChange={(e) =>
                          setEditingBlog((prev) => ({ ...prev, isPublished: e.target.checked }))
                        }
                        className="w-4 h-4 accent-brand-blue-600"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-3 cursor-pointer p-2.5 rounded-xl bg-amber-50/70 hover:bg-amber-50 border border-amber-200/60 transition">
                      <div>
                        <span className="block text-xs font-bold text-slate-800">
                          Featured Guide
                        </span>
                        <span className="block text-[11px] text-slate-500">
                          Pin as the hero article at top of Blogs page
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={editingBlog.isFeatured}
                        onChange={(e) =>
                          setEditingBlog((prev) => ({ ...prev, isFeatured: e.target.checked }))
                        }
                        className="w-4 h-4 accent-amber-500"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </form>
        ) : (
          /* ================= BLOG LIST / DASHBOARD VIEW ================= */
          <div className="space-y-6">
            {/* Title & Primary Action */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Manage Website Blogs
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Create, edit, update pictures, feature, or remove solar blog articles. Only the blog section is editable here.
                </p>
              </div>
              <button
                onClick={openCreateEditor}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white text-xs sm:text-sm font-bold shadow-lg shadow-brand-blue-600/20 transition self-start sm:self-auto cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New Blog Article</span>
              </button>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Total Articles
                </p>
                <p className="text-2xl font-black text-slate-900 mt-1">{blogs.length}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                  Published Live
                </p>
                <p className="text-2xl font-black text-slate-900 mt-1">{publishedCount}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Hidden Drafts
                </p>
                <p className="text-2xl font-black text-slate-900 mt-1">{draftCount}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-amber-600">
                  Featured Guide
                </p>
                <p className="text-xs font-bold text-slate-800 mt-2 line-clamp-1">
                  {featuredBlog ? featuredBlog.title : 'First published blog'}
                </p>
              </div>
            </div>

            {/* Search & Filter */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-grow max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search blogs by title, category, or author..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
                />
              </div>

              <div className="flex items-center gap-2">
                {['All', 'Published', 'Drafts'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setStatusFilter(tab)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      statusFilter === tab
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Blogs Table / Cards */}
            {blogsLoading ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
                <div className="w-8 h-8 border-2 border-brand-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs font-semibold text-slate-500">Loading blog articles...</p>
              </div>
            ) : filteredBlogs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
                <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-700">No blog articles found</p>
                <p className="text-xs text-slate-500">
                  {blogs.length === 0
                    ? 'Click "New Blog Article" to publish your first solar blog.'
                    : 'Try adjusting your search or filter.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBlogs.map((blog) => (
                  <div
                    key={blog._id || blog.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs hover:shadow-md transition flex flex-col md:flex-row gap-4 sm:gap-5 items-start md:items-center justify-between"
                  >
                    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center min-w-0 flex-grow">
                      {/* Cover Thumbnail */}
                      <div className="w-full sm:w-36 h-28 sm:h-24 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                        {blog.coverImage ? (
                          <img
                            src={blog.coverImage}
                            alt={blog.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="w-7 h-7 text-slate-300" />
                        )}
                      </div>

                      {/* Info */}
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-blue-50 text-brand-blue-700 border border-brand-blue-100">
                            {blog.category}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              blog.isPublished
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}
                          >
                            {blog.isPublished ? 'Published' : 'Draft'}
                          </span>
                          {blog.isFeatured && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-amber-500/20 text-brand-amber-800 border border-brand-amber-500/30">
                              <Star className="w-2.5 h-2.5 fill-brand-amber-500 text-brand-amber-500" />
                              Featured
                            </span>
                          )}
                        </div>

                        <h2 className="text-sm sm:text-base font-extrabold text-slate-900 line-clamp-2">
                          {blog.title}
                        </h2>

                        <p className="text-xs text-slate-500 line-clamp-1">{blog.summary}</p>

                        <p className="text-[11px] text-slate-400">
                          {blog.date} • {blog.author} • {blog.readTimeMinutes} min read
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                      <button
                        onClick={() => handleQuickToggle(blog, 'isFeatured')}
                        title={blog.isFeatured ? 'Unfeature' : 'Set as Featured Guide'}
                        className={`p-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                          blog.isFeatured
                            ? 'bg-brand-amber-50 border-brand-amber-300 text-brand-amber-700'
                            : 'bg-white border-slate-200 text-slate-500 hover:text-brand-amber-600 hover:border-brand-amber-300'
                        }`}
                      >
                        <Star className={`w-4 h-4 ${blog.isFeatured ? 'fill-brand-amber-500' : ''}`} />
                      </button>

                      <button
                        onClick={() => handleQuickToggle(blog, 'isPublished')}
                        className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition cursor-pointer"
                      >
                        {blog.isPublished ? 'Unpublish' : 'Publish'}
                      </button>

                      {blog.isPublished && (
                        <Link
                          to={`/blog/${blog.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-brand-blue-600 transition"
                          title="View Live Article"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                      )}

                      <button
                        onClick={() => openEditEditor(blog)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        onClick={() => setDeleteTarget(blog)}
                        className="p-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 transition cursor-pointer"
                        title="Delete Article"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* ================= IMAGE PICKER / INSERT MODAL ================= */}
      {imagePickerMode && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  {imagePickerMode === 'cover'
                    ? 'Choose Cover Picture'
                    : 'Insert Picture into Blog Content'}
                </h3>
                <p className="text-xs text-slate-500">
                  Upload a new photo, paste an image URL, or pick from existing Aquasol blog images.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setImagePickerMode(null)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {imagePickerMode === 'inline' && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Picture Caption / Alt Text (optional)
                  </label>
                  <input
                    type="text"
                    value={inlineCaption}
                    onChange={(e) => setInlineCaption(e.target.value)}
                    placeholder="e.g. 3 kW Rooftop Solar Installation in Kharadi, Pune"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
                  />
                </div>
              )}

              {/* Upload new file */}
              <div className="p-4 rounded-2xl bg-brand-blue-50/70 border border-brand-blue-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-center sm:text-left">
                  <p className="text-xs font-bold text-brand-blue-950">
                    Upload New Picture from Computer / Phone
                  </p>
                  <p className="text-[11px] text-brand-blue-700">
                    Supports JPG, PNG, WEBP, GIF (auto-compressed, max 10 MB)
                  </p>
                </div>
                <input
                  ref={inlineFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={
                    imagePickerMode === 'cover' ? handleCoverFileChange : handleInlineFileUpload
                  }
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingInline || uploadingCover}
                  onClick={() => {
                    if (imagePickerMode === 'cover') {
                      setImagePickerMode(null);
                      coverFileInputRef.current?.click();
                    } else {
                      inlineFileInputRef.current?.click();
                    }
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white text-xs font-bold shadow-sm transition cursor-pointer shrink-0"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingInline ? 'Uploading...' : 'Upload Image'}</span>
                </button>
              </div>

              {/* Paste custom URL */}
              {imagePickerMode === 'inline' && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={inlineCustomUrl}
                    onChange={(e) => setInlineCustomUrl(e.target.value)}
                    placeholder="Or paste an image URL (https://... or /images/blogs/...)"
                    className="flex-grow px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
                  />
                  <button
                    type="button"
                    disabled={!inlineCustomUrl.trim()}
                    onClick={() => handleSelectPickerImage(inlineCustomUrl.trim())}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                  >
                    Insert URL
                  </button>
                </div>
              )}

              {/* Built-in Aquasol Solar Images */}
              <div className="space-y-2.5">
                <p className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                  Aquasol Solar Gallery
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {PRESET_BLOG_IMAGES.map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => handleSelectPickerImage(img.url)}
                      className="group text-left rounded-2xl overflow-hidden border border-slate-200 hover:border-brand-blue-500 hover:shadow-md transition cursor-pointer"
                    >
                      <div className="h-24 bg-slate-100 overflow-hidden">
                        <img
                          src={img.url}
                          alt={img.label}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <p className="p-2 text-[11px] font-semibold text-slate-700 line-clamp-1">
                        {img.label}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Previously Uploaded Pictures */}
              <div className="space-y-2.5">
                <p className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                  Previously Uploaded Pictures
                </p>
                {mediaLoading ? (
                  <p className="text-xs text-slate-400">Loading uploaded pictures...</p>
                ) : uploadedMedia.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No custom pictures uploaded yet. Upload one above to reuse it across blogs.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {uploadedMedia.map((item) => (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => handleSelectPickerImage(item.url)}
                        className="group text-left rounded-2xl overflow-hidden border border-slate-200 hover:border-brand-blue-500 hover:shadow-md transition cursor-pointer"
                      >
                        <div className="h-24 bg-slate-100 overflow-hidden">
                          <img
                            src={resolveBlogImageUrl(item.url)}
                            alt={item.originalName}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <p className="p-2 text-[11px] font-semibold text-slate-700 line-clamp-1">
                          {item.originalName}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= DELETE CONFIRMATION MODAL ================= */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-2xl bg-red-100 text-red-600 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Delete Blog Article?</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Are you sure you want to permanently delete{' '}
                  <span className="font-bold text-slate-900">"{deleteTarget.title}"</span>? This
                  cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete Article'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBlogPage;
