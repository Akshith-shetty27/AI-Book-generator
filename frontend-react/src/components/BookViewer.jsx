import React, { useState } from 'react';
import { downloadUrl } from '../utils/api';

export default function BookViewer({ book, onReset }) {
  const [activeChapter, setActiveChapter] = useState(null); // null = show overview
  const [showPreface, setShowPreface] = useState(false);
  const [showConclusion, setShowConclusion] = useState(false);

  const chapter = activeChapter !== null ? book.chapters[activeChapter] : null;

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="text-center py-6 border-b-2 border-ink-100">
        <p className="font-body text-gold text-sm uppercase tracking-widest mb-2">Generated Book</p>
        <h1 className="font-display text-3xl sm:text-4xl text-ink-900 font-bold leading-tight">
          {book.title}
        </h1>
        {book.subtitle && (
          <p className="font-display italic text-ink-500 mt-2 text-lg">{book.subtitle}</p>
        )}
        <div className="flex flex-wrap justify-center gap-4 mt-4 text-sm text-ink-400 font-body">
          <span>📚 {book.chapter_count} chapters</span>
          <span>✍️ ~{book.total_words?.toLocaleString()} words</span>
          <span>👥 {book.target_audience}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 justify-center">
        <a
          href={downloadUrl(book.id)}
          download
          className="px-5 py-2.5 bg-ink-900 text-parchment font-body font-medium rounded-lg
                     hover:bg-gold hover:text-ink-900 transition-all duration-200 text-sm"
        >
          ↓ Download Book
        </a>
        <button
          onClick={onReset}
          className="px-5 py-2.5 border-2 border-ink-300 text-ink-600 font-body font-medium
                     rounded-lg hover:border-ink-900 hover:text-ink-900 transition-all duration-200 text-sm"
        >
          + New Book
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sidebar TOC */}
        <div className="lg:col-span-1 space-y-2">
          <h3 className="font-display text-ink-700 font-semibold text-sm uppercase tracking-wider mb-3">
            Contents
          </h3>

          {/* Overview */}
          <button
            onClick={() => { setActiveChapter(null); setShowPreface(false); setShowConclusion(false); }}
            className={`w-full text-left px-3 py-2.5 rounded-lg font-body text-sm transition-colors ${
              activeChapter === null && !showPreface && !showConclusion
                ? 'bg-gold/20 text-ink-900 font-semibold'
                : 'text-ink-500 hover:bg-parchment-dark'
            }`}
          >
            📖 Overview
          </button>

          {/* Preface */}
          <button
            onClick={() => { setActiveChapter(null); setShowPreface(true); setShowConclusion(false); }}
            className={`w-full text-left px-3 py-2.5 rounded-lg font-body text-sm transition-colors ${
              showPreface ? 'bg-gold/20 text-ink-900 font-semibold' : 'text-ink-500 hover:bg-parchment-dark'
            }`}
          >
            ✦ Preface
          </button>

          {/* Chapters */}
          {book.chapters.map((ch, i) => (
            <button
              key={i}
              onClick={() => { setActiveChapter(i); setShowPreface(false); setShowConclusion(false); }}
              className={`w-full text-left px-3 py-2.5 rounded-lg font-body text-sm transition-colors leading-snug ${
                activeChapter === i ? 'bg-gold/20 text-ink-900 font-semibold' : 'text-ink-500 hover:bg-parchment-dark'
              }`}
            >
              <span className="font-mono text-xs text-ink-300 mr-2">{String(i + 1).padStart(2, '0')}</span>
              {ch.title}
            </button>
          ))}

          {/* Conclusion */}
          <button
            onClick={() => { setActiveChapter(null); setShowPreface(false); setShowConclusion(true); }}
            className={`w-full text-left px-3 py-2.5 rounded-lg font-body text-sm transition-colors ${
              showConclusion ? 'bg-gold/20 text-ink-900 font-semibold' : 'text-ink-500 hover:bg-parchment-dark'
            }`}
          >
            ✦ Conclusion
          </button>
        </div>

        {/* Main content */}
        <div className="lg:col-span-2 bg-white/60 border border-ink-100 rounded-xl p-6 min-h-64">
          {/* Overview */}
          {activeChapter === null && !showPreface && !showConclusion && (
            <div className="space-y-4 animate-slide-up">
              <h2 className="font-display text-2xl text-ink-900 font-bold">Book Overview</h2>
              <p className="font-body text-ink-600 leading-relaxed">{book.overview}</p>
              <div>
                <h3 className="font-display text-sm uppercase tracking-wider text-ink-400 mb-2">Key Themes</h3>
                <div className="flex flex-wrap gap-2">
                  {book.themes?.map((t, i) => (
                    <span key={i} className="px-3 py-1 bg-parchment-dark border border-ink-200 rounded-full text-sm font-body text-ink-600">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-display text-sm uppercase tracking-wider text-ink-400 mb-2">Table of Contents</h3>
                <ol className="space-y-1">
                  {book.chapters.map((ch, i) => (
                    <li key={i} className="flex gap-3 font-body text-sm text-ink-600">
                      <span className="font-mono text-ink-300 shrink-0">{String(i + 1).padStart(2, '0')}</span>
                      {ch.title}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}

          {/* Preface */}
          {showPreface && (
            <div className="space-y-4 animate-slide-up">
              <h2 className="font-display text-2xl text-ink-900 font-bold italic">Preface</h2>
              <div className="chapter-content font-body text-ink-700 leading-relaxed text-[15px]">
                {book.preface?.split('\n').map((p, i) => p.trim() && <p key={i}>{p}</p>)}
              </div>
            </div>
          )}

          {/* Chapter */}
          {activeChapter !== null && chapter && (
            <div className="space-y-4 animate-slide-up">
              <div>
                <p className="font-mono text-xs text-ink-300 uppercase tracking-widest mb-1">
                  Chapter {chapter.number}
                </p>
                <h2 className="font-display text-2xl text-ink-900 font-bold">{chapter.title}</h2>
                <p className="text-xs text-ink-300 font-body mt-1">~{chapter.word_count?.toLocaleString()} words</p>
              </div>
              <div className="chapter-content font-body text-ink-700 leading-relaxed text-[15px]">
                {chapter.content?.split('\n').map((p, i) => {
                  if (!p.trim()) return null;
                  if (p.startsWith('**') && p.endsWith('**')) {
                    return <h3 key={i} className="font-display font-semibold text-lg text-ink-800 mt-4 mb-2">{p.replace(/\*\*/g, '')}</h3>;
                  }
                  return <p key={i}>{p}</p>;
                })}
              </div>
            </div>
          )}

          {/* Conclusion */}
          {showConclusion && (
            <div className="space-y-4 animate-slide-up">
              <h2 className="font-display text-2xl text-ink-900 font-bold italic">Conclusion</h2>
              <div className="chapter-content font-body text-ink-700 leading-relaxed text-[15px]">
                {book.conclusion?.split('\n').map((p, i) => p.trim() && <p key={i}>{p}</p>)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
