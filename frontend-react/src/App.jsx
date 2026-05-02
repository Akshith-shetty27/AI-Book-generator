import React from 'react';
import './index.css';
import BookForm from './components/BookForm';
import ProgressIndicator from './components/ProgressIndicator';
import BookViewer from './components/BookViewer';
import { useBookGenerator } from './hooks/useBookGenerator';

export default function App() {
  const { status, progress, message, book, error, generate, reset } = useBookGenerator();

  return (
    <div className="min-h-screen bg-parchment">
      {/* Decorative header line */}
      <div className="h-1 bg-gradient-to-r from-transparent via-gold to-transparent" />

      <div className="max-w-4xl mx-auto px-4 py-10">
        {/* Brand header */}
        <header className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 border border-ink-200 rounded-full
                          bg-white/50 text-xs font-body text-ink-400 uppercase tracking-widest mb-6">
            <span className="text-gold">✦</span> Powered by Groq AI
          </div>
          <h1 className="font-display text-5xl sm:text-6xl text-ink-900 font-bold leading-none">
            AI Book Generator
          </h1>
          <p className="font-body text-ink-400 mt-4 text-lg max-w-lg mx-auto leading-relaxed">
            Enter any topic and watch as a complete, structured book is written for you — chapter by chapter.
          </p>
        </header>

        {/* Main card */}
        <main className="bg-white/70 backdrop-blur-sm border border-ink-100 rounded-2xl
                         shadow-xl shadow-ink-900/5 p-8 sm:p-10">

          {/* Error banner */}
          {status === 'error' && (
            <div className="mb-6 px-4 py-3 bg-red-50 border border-red-200 rounded-lg
                            text-red-700 font-body text-sm flex items-start gap-3">
              <span className="text-lg shrink-0">⚠</span>
              <div>
                <p className="font-semibold">Generation failed</p>
                <p className="mt-0.5 text-red-500">{error}</p>
              </div>
            </div>
          )}

          {/* States */}
          {(status === 'idle' || status === 'error') && (
            <BookForm onSubmit={generate} disabled={false} />
          )}

          {status === 'loading' && (
            <ProgressIndicator progress={progress} message={message} />
          )}

          {status === 'done' && book && (
            <BookViewer book={book} onReset={reset} />
          )}
        </main>

        {/* Footer */}
        <footer className="text-center mt-10 font-body text-ink-300 text-xs space-x-4">
          <span>AI Book Generator</span>
          <span>·</span>
          <a href="http://localhost:8000/docs" target="_blank" rel="noreferrer"
             className="hover:text-gold transition-colors">API Docs</a>
          <span>·</span>
          <a href="http://localhost:4200" target="_blank" rel="noreferrer"
             className="hover:text-gold transition-colors">Admin Dashboard</a>
        </footer>
      </div>
    </div>
  );
}
