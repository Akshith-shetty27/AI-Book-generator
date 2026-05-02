import React from 'react';

const STAGES = [
  { min: 0,  max: 14, label: 'Researching topic' },
  { min: 15, max: 84, label: 'Writing chapters' },
  { min: 85, max: 94, label: 'Compiling book' },
  { min: 95, max: 100, label: 'Finalizing' },
];

function getStage(progress) {
  return STAGES.find(s => progress >= s.min && progress <= s.max) || STAGES[0];
}

export default function ProgressIndicator({ progress, message }) {
  const stage = getStage(progress);

  return (
    <div className="py-10 space-y-6 animate-fade-in">
      {/* Quill animation */}
      <div className="flex justify-center">
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 rounded-full bg-gold/10 animate-pulse-slow" />
          <div className="absolute inset-3 rounded-full bg-gold/20 animate-pulse-slow" style={{ animationDelay: '0.5s' }} />
          <div className="absolute inset-0 flex items-center justify-center text-4xl animate-bounce">
            ✦
          </div>
        </div>
      </div>

      {/* Stage */}
      <div className="text-center">
        <p className="font-display text-xl text-ink-700 font-semibold">{stage.label}</p>
        <p className="font-body text-ink-400 text-sm mt-1">{message}</p>
      </div>

      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs font-mono text-ink-400">
          <span>Progress</span>
          <span className="text-gold font-semibold">{progress}%</span>
        </div>
        <div className="h-3 bg-parchment-dark rounded-full overflow-hidden border border-ink-100">
          <div
            className="h-full shimmer-bar rounded-full transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Stage dots */}
      <div className="flex justify-center gap-6">
        {STAGES.map((s, i) => {
          const active = progress >= s.min;
          const current = progress >= s.min && progress <= s.max;
          return (
            <div key={i} className="flex flex-col items-center gap-1">
              <div className={`w-3 h-3 rounded-full transition-all duration-500 ${
                current ? 'bg-gold scale-125 shadow-md shadow-gold/40' :
                active  ? 'bg-ink-600' : 'bg-ink-200'
              }`} />
              <span className={`text-xs font-body hidden sm:block ${
                current ? 'text-gold font-semibold' :
                active  ? 'text-ink-500' : 'text-ink-300'
              }`}>
                {s.label.split(' ')[0]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
