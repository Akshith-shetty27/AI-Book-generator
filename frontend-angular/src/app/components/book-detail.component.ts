import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService, BookFull } from '../services/api.service';

@Component({
  selector: 'app-book-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="p-8 space-y-6">
      <!-- Back -->
      <a routerLink="/books" class="inline-flex items-center gap-2 text-white/40 hover:text-white transition-colors text-sm font-mono">
        ← Back to Books
      </a>

      <!-- Loading -->
      <div *ngIf="loading" class="space-y-4">
        <div class="h-8 bg-white/10 rounded w-1/2 animate-pulse"></div>
        <div class="h-4 bg-white/5 rounded w-1/3 animate-pulse"></div>
      </div>

      <!-- Book content -->
      <div *ngIf="!loading && book">
        <!-- Header -->
        <div class="card p-8 mb-6">
          <p class="font-mono text-yellow-400/60 text-xs uppercase tracking-widest mb-2">Generated Book</p>
          <h1 class="font-display text-4xl text-white font-bold">{{ book.title }}</h1>
          <p *ngIf="book.subtitle" class="font-display italic text-white/50 mt-2 text-xl">{{ book.subtitle }}</p>
          <p class="text-white/40 mt-4 font-sans text-sm leading-relaxed">{{ book.overview }}</p>
          <div class="flex flex-wrap gap-4 mt-5 text-sm font-mono">
            <span class="text-yellow-400">{{ book.chapter_count }} chapters</span>
            <span class="text-white/30">·</span>
            <span class="text-white/50">{{ book.total_words?.toLocaleString() }} words</span>
            <span class="text-white/30">·</span>
            <span class="text-white/50">{{ book.target_audience }}</span>
          </div>
          <div class="flex flex-wrap gap-2 mt-4">
            <span *ngFor="let t of book.themes"
                  class="px-2.5 py-1 text-xs font-mono bg-yellow-400/5 border border-yellow-400/20
                         text-yellow-400/70 rounded-full">
              {{ t }}
            </span>
          </div>
          <div class="mt-5">
            <a [href]="api.downloadUrl(book.id)" download
               class="inline-flex items-center gap-2 px-5 py-2.5 bg-yellow-400 text-black
                      rounded-lg text-sm font-semibold hover:bg-yellow-300 transition-colors">
              ↓ Download Book
            </a>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <!-- TOC Sidebar -->
          <div class="lg:col-span-1 card p-4 h-fit">
            <p class="font-mono text-white/30 text-xs uppercase tracking-wider mb-3 px-2">Contents</p>
            <button (click)="setActive('preface')"
                    [class.text-yellow-400]="active === 'preface'"
                    [class.bg-yellow-400]="active === 'preface'"
                    class="w-full text-left px-3 py-2 rounded-lg text-sm font-sans transition-all
                           text-white/50 hover:text-white hover:bg-white/5 mb-1">
              Preface
            </button>
            <button *ngFor="let ch of book.chapters; let i = index"
                    (click)="setActive(i)"
                    [class.bg-yellow-400]="active === i"
                    class="w-full text-left px-3 py-2 rounded-lg text-sm font-sans transition-all
                           leading-snug mb-0.5 hover:bg-white/5"
                    [ngClass]="active === i ? 'text-black bg-yellow-400' : 'text-white/50 hover:text-white'">
              <span class="font-mono text-xs mr-2 opacity-50">{{ padNum(i+1) }}</span>{{ ch.title }}
            </button>
            <button (click)="setActive('conclusion')"
                    [class.text-yellow-400]="active === 'conclusion'"
                    class="w-full text-left px-3 py-2 rounded-lg text-sm font-sans transition-all
                           text-white/50 hover:text-white hover:bg-white/5 mt-1">
              Conclusion
            </button>
          </div>

          <!-- Content pane -->
          <div class="lg:col-span-3 card p-8 min-h-96">
            <!-- Preface -->
            <div *ngIf="active === 'preface'">
              <h2 class="font-display text-2xl text-white font-bold italic mb-6">Preface</h2>
              <div class="space-y-4">
                <p *ngFor="let p of splitParagraphs(book.preface)"
                   class="text-white/70 leading-relaxed font-sans text-[15px]">{{ p }}</p>
              </div>
            </div>

            <!-- Chapter -->
            <div *ngIf="typeof active === 'number'">
              <p class="font-mono text-white/30 text-xs uppercase tracking-widest mb-1">
                Chapter {{ (active as number) + 1 }}
              </p>
              <h2 class="font-display text-2xl text-white font-bold mb-1">
                {{ book.chapters[active as number].title }}
              </h2>
              <p class="font-mono text-white/30 text-xs mb-6">
                ~{{ book.chapters[active as number].word_count?.toLocaleString() }} words
              </p>
              <div class="space-y-4">
                <p *ngFor="let p of splitParagraphs(book.chapters[active as number].content)"
                   class="text-white/70 leading-relaxed font-sans text-[15px]">{{ p }}</p>
              </div>
            </div>

            <!-- Conclusion -->
            <div *ngIf="active === 'conclusion'">
              <h2 class="font-display text-2xl text-white font-bold italic mb-6">Conclusion</h2>
              <div class="space-y-4">
                <p *ngFor="let p of splitParagraphs(book.conclusion)"
                   class="text-white/70 leading-relaxed font-sans text-[15px]">{{ p }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Error -->
      <div *ngIf="error" class="card p-6 border-red-500/20">
        <p class="text-red-400">{{ error }}</p>
      </div>
    </div>
  `
})
export class BookDetailComponent implements OnInit {
  book: BookFull | null = null;
  active: number | 'preface' | 'conclusion' = 'preface';
  loading = true;
  error = '';

  constructor(private route: ActivatedRoute, public api: ApiService) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id') || '';
    this.api.getBook(id).subscribe({
      next: (b) => { this.book = b; this.loading = false; },
      error: (e) => { this.error = 'Book not found: ' + (e.message || ''); this.loading = false; }
    });
  }

  setActive(val: number | 'preface' | 'conclusion') { this.active = val; }
  padNum(n: number): string { return String(n).padStart(2, '0'); }
  splitParagraphs(text: string): string[] {
    return (text || '').split('\n').map(p => p.trim()).filter(Boolean);
  }
  get typeof() { return typeof; }
}
