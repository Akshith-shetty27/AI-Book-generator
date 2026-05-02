import React, { useState } from 'react';

export default function BookForm({ onSubmit, disabled }) {
  const [topic, setTopic] = useState('');
  const [chapters, setChapters] = useState(5);
  const [words, setWords] = useState(500);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (topic.trim()) onSubmit(topic.trim(), chapters, words);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Topic */}
      <div>
        <label className="block font-display text-ink-700 text-sm font-semibold mb-2 tracking-wide uppercase">
          Book Topic
        </label>
        <input
          type="text"
          value={topic}
          onChange={e => setTopic(e.target.value)}
          placeholder="e.g. The History of Ancient Rome, Quantum Computing, Stoic Philosophy..."
          disabled={disabled}
          required
          className="w-full px-4 py-3 bg-parchment border-2 border-ink-200 rounded-lg
                     font-body text-ink-800 placeholder-ink-300
                     focus:outline-none focus:border-gold transition-colors duration-200
                     disabled:opacity-50 disabled:cursor-not-allowed"
        />
      </div>

      {/* Chapters + Words */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block font-display text-ink-700 text-sm font-semibold mb-2 tracking-wide uppercase">
            Chapters
          </label>
          <div className="flex items-center gap-3">
            <input
              type="range" min={1} max={15} value={chapters}
              onChange={e => setChapters(Number(e.target.value))}
              disabled={disabled}
              className="flex-1 accent-gold"
            />
            <span className="font-mono text-gold font-semibold text-lg w-8 text-center">
              {chapters}
            </span>
          </div>
        </div>

        <div>
          <label className="block font-display text-ink-700 text-sm font-semibold mb-2 tracking-wide uppercase">
            Words / Chapter
          </label>
          <div className="flex items-center gap-3">
            <input
              type="range" min={200} max={2000} step={100} value={words}
              onChange={e => setWords(Number(e.target.value))}
              disabled={disabled}
              className="flex-1 accent-gold"
            />
            <span className="font-mono text-gold font-semibold text-lg w-14 text-center">
              {words}
            </span>
          </div>
        </div>
      </div>

      {/* Estimate */}
      <p className="text-ink-400 font-body text-sm">
        Estimated length: ~<span className="text-ink-600 font-semibold">{(chapters * words).toLocaleString()}</span> words
        &nbsp;·&nbsp; ~<span className="text-ink-600 font-semibold">{Math.ceil((chapters * words) / 250)}</span> pages
      </p>

      {/* Submit */}
      <button
        type="submit"
        disabled={disabled || !topic.trim()}
        className="w-full py-4 px-8 bg-ink-900 text-parchment font-display font-semibold
                   text-lg tracking-wide rounded-lg border-2 border-ink-900
                   hover:bg-gold hover:border-gold hover:text-ink-900
                   disabled:opacity-40 disabled:cursor-not-allowed
                   transition-all duration-300 shadow-md hover:shadow-lg"
      >
        {disabled ? 'Generating…' : '✦ Generate Book'}
      </button>
    </form>
  );
}
