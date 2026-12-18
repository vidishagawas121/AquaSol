import React from 'react';
import { CheckCircle } from 'lucide-react';
import { resolveBlogImageUrl } from '../services/blogService';

const parseInlineStyles = (text) => {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
};

const BlogContentRenderer = ({ content }) => {
  if (!content) return null;

  const lines = content.split('\n');
  const elements = [];
  let currentList = [];
  let listType = null; // 'ul' or 'ol'

  const flushList = () => {
    if (currentList.length > 0) {
      if (listType === 'ul') {
        elements.push(
          <ul key={`ul-${elements.length}`} className="space-y-2.5 my-4 pl-1">
            {currentList.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>{parseInlineStyles(item)}</div>
              </li>
            ))}
          </ul>
        );
      } else if (listType === 'ol') {
        elements.push(
          <div key={`ol-${elements.length}`} className="space-y-3 my-5">
            {currentList.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-3.5 sm:p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs sm:text-sm text-slate-700 leading-relaxed shadow-sm"
              >
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-brand-blue-600 text-white font-bold text-xs shrink-0 mt-0.5 shadow-sm">
                  {idx + 1}
                </span>
                <div className="pt-0.5">{parseInlineStyles(item)}</div>
              </div>
            ))}
          </div>
        );
      }
      currentList = [];
      listType = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (!line) {
      flushList();
      continue;
    }

    // Inline Image: ![alt or caption](image_url)
    const imageMatch = line.match(/^!\[(.*?)\]\((.*?)\)$/);
    if (imageMatch) {
      flushList();
      const altText = imageMatch[1].trim();
      const imageUrl = resolveBlogImageUrl(imageMatch[2].trim());
      if (imageUrl) {
        elements.push(
          <figure key={`img-${i}`} className="my-6 rounded-2xl overflow-hidden border border-slate-100 bg-slate-50 shadow-md">
            <img
              src={imageUrl}
              alt={altText || 'Aquasol Energy solar guide illustration'}
              className="w-full max-h-[420px] object-cover"
              loading="lazy"
            />
            {altText && (
              <figcaption className="px-4 py-2.5 text-xs text-slate-600 bg-slate-50 border-t border-slate-100 text-center font-medium">
                {altText}
              </figcaption>
            )}
          </figure>
        );
      }
      continue;
    }

    // Heading 3: ### Heading
    if (line.startsWith('### ')) {
      flushList();
      elements.push(
        <h3
          key={`h3-${i}`}
          className="text-base sm:text-lg font-extrabold text-slate-900 mt-7 mb-3 flex items-center gap-2.5 border-b border-slate-100 pb-2"
        >
          <span className="w-1.5 h-4.5 bg-brand-amber-500 rounded-full inline-block shrink-0" />
          <span>{line.replace('### ', '')}</span>
        </h3>
      );
      continue;
    }

    // Heading 2: ## Heading
    if (line.startsWith('## ')) {
      flushList();
      elements.push(
        <h2 key={`h2-${i}`} className="text-lg sm:text-xl font-black text-slate-900 mt-8 mb-3">
          {line.replace('## ', '')}
        </h2>
      );
      continue;
    }

    // Bullet item: * text or - text
    if (line.startsWith('* ') || line.startsWith('- ')) {
      if (listType && listType !== 'ul') flushList();
      listType = 'ul';
      currentList.push(line.replace(/^[\*\-]\s+/, ''));
      continue;
    }

    // Numbered item: 1. text
    if (/^\d+\.\s+/.test(line)) {
      if (listType && listType !== 'ol') flushList();
      listType = 'ol';
      currentList.push(line.replace(/^\d+\.\s+/, ''));
      continue;
    }

    // Formula block: $$\text{...}$$
    if (line.startsWith('$$') || line.includes('\\text{')) {
      flushList();
      const formulaText = line.replace(/\$\$/g, '').replace(/\\text\{([^}]+)\}/g, '$1');
      elements.push(
        <div
          key={`formula-${i}`}
          className="my-4 p-4 rounded-2xl bg-brand-blue-50/80 border border-brand-blue-100 text-brand-blue-900 text-xs sm:text-sm font-semibold text-center shadow-inner"
        >
          {formulaText}
        </div>
      );
      continue;
    }

    // Normal paragraph
    flushList();
    elements.push(
      <p key={`p-${i}`} className="text-xs sm:text-sm text-slate-700 leading-relaxed my-3">
        {parseInlineStyles(line)}
      </p>
    );
  }

  flushList();
  return <div className="prose prose-slate max-w-none">{elements}</div>;
};

export default BlogContentRenderer;
