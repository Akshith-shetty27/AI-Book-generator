import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, Stats } from '../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-8 space-y-8">
      <!-- Header -->
      <div>
        <h1 class="font-display text-3xl text-white font-bold">Dashboard</h1>
        <p class="text-white/40 font-sans mt-1 text-sm">Overview of your AI book generation activity</p>
      </div>

      <!-- Loading -->
      <div *ngIf="loading" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div *ngFor="let _ of [1,2,3,4]" class="stat-card p-6 animate-pulse">
          <div class="h-3 bg-white/10 rounded w-24 mb-3"></div>
          <div class="h-8 bg-white/10 rounded w-16"></div>
        </div>
      </div>

      <!-- Stats grid -->
      <div *ngIf="!loading && stats" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="stat-card p-6">
          <p class="text-white/40 text-xs font-mono uppercase tracking-wider mb-2">Total Books</p>
          <p class="text-4xl font-display text-yellow-400 font-bold">{{ stats.total_books }}</p>
        </div>
        <div class="stat-card p-6">
          <p class="text-white/40 text-xs font-mono uppercase tracking-wider mb-2">Total Chapters</p>
          <p class="text-4xl font-display text-yellow-400 font-bold">{{ stats.total_chapters }}</p>
        </div>
        <div class="stat-card p-6">
          <p class="text-white/40 text-xs font-mono uppercase tracking-wider mb-2">API Calls Today</p>
          <p class="text-4xl font-display text-yellow-400 font-bold">{{ stats.api_calls_today }}</p>
        </div>
        <div class="stat-card p-6">
          <p class="text-white/40 text-xs font-mono uppercase tracking-wider mb-2">Tokens Used</p>
          <p class="text-4xl font-display text-yellow-400 font-bold">{{ formatNumber(stats.tokens_used) }}</p>
        </div>
      </div>

      <!-- Avg generation time -->
      <div *ngIf="!loading && stats" class="card p-6">
        <h2 class="font-display text-white font-semibold mb-4">Performance</h2>
        <div class="flex items-center gap-4">
          <div class="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-yellow-600 to-yellow-400 rounded-full"
                 style="width: 65%"></div>
          </div>
          <span class="font-mono text-sm text-yellow-400 shrink-0">
            avg {{ stats.avg_generation_time_sec }}s / book
          </span>
        </div>
      </div>

      <!-- Recent activity -->
      <div *ngIf="!loading && stats" class="card p-6">
        <h2 class="font-display text-white font-semibold mb-4">Recent Activity</h2>
        <div *ngIf="stats.recent_activity.length === 0"
             class="text-white/30 text-sm font-mono py-4 text-center">
          No activity yet. Generate your first book!
        </div>
        <div class="space-y-3">
          <div *ngFor="let item of stats.recent_activity"
               class="flex items-center gap-4 py-2.5 border-b border-white/5 last:border-0">
            <span class="text-yellow-400 text-xs">✦</span>
            <div class="flex-1">
              <p class="text-sm text-white/80 font-sans">{{ item.event }}</p>
            </div>
            <span class="font-mono text-xs text-white/30 shrink-0">
              {{ formatTime(item.time) }}
            </span>
          </div>
        </div>
      </div>

      <!-- Error -->
      <div *ngIf="error" class="card p-6 border-red-500/20 bg-red-500/5">
        <p class="text-red-400 text-sm font-mono">{{ error }}</p>
        <p class="text-white/40 text-xs mt-1">Make sure the backend is running on port 8000.</p>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  stats: Stats | null = null;
  loading = true;
  error = '';

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getStats().subscribe({
      next: (s) => { this.stats = s; this.loading = false; },
      error: (e) => { this.error = 'Could not load stats: ' + (e.message || 'Server error'); this.loading = false; }
    });
  }

  formatNumber(n: number): string {
    if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
    return String(n);
  }

  formatTime(iso: string): string {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch { return iso; }
  }
}
