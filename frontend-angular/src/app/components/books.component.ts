import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService, BookMeta } from '../services/api.service';

@Component({
  selector: 'app-books',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="p-8 space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="font-display text-3xl text-white font-bold">Books</h1>
          <p class="text-white/40 text-sm mt-1">{{ books.length }} book{{ books.length !== 1 ? 's' : '' }} generated</p>
        </div>
        <a href="http://localhost:3000" target="_blank"
           class="px-4 py-2 bg-yellow-400/10 border border-yellow-400/30 text-yellow-300
                  rounded-lg text-sm font-sans hover:bg-yellow-400/20 transition-colors">
          + Generate New Book
        </a>
      </div>

      <!-- Loading skeletons -->
      <div *ngIf="loading" class="space-y-3">
        <div *ngFor="let _ of [1,2,3]" class="card p-5 animate-pulse">
          <div class="h-4 bg-white/10 rounded w-2/3 mb-2"></div>
          <div class="h-3 bg-white/5 rounded w-1/3"></div>
        </div>
      </div>

      <!-- Empty state -->
      <div *ngIf="!loading && books.length === 0"
           class="card p-12 text-center">
        <p class="text-5xl mb-4">📚</p>
        <p class="font-display text-white text-xl font-semibold">No books yet</p>
        <p class="text-white/40 text-sm mt-2">Generate your first book from the main app.</p>
        <a href="http://localhost:3000" target="_blank"
           class="inline-block mt-4 px-5 py-2.5 bg-yellow-400 text-black rounded-lg
                  text-sm font-semibold hover:bg-yellow-300 transition-colors">
          Open Generator →
        </a>
      </div>

      <!-- Books table -->
      <div *ngIf="!loading && books.length > 0" class="card overflow-hidden">
        <table class="w-full">
          <thead>
            <tr class="border-b border-white/5">
              <th class="px-6 py-3 text-left text-xs font-mono text-white/30 uppercase tracking-wider">Title</th>
              <th class="px-6 py-3 text-left text-xs font-mono text-white/30 uppercase tracking-wider hidden sm:table-cell">Topic</th>
              <th class="px-6 py-3 text-left text-xs font-mono text-white/30 uppercase tracking-wider hidden md:table-cell">Chapters</th>
              <th class="px-6 py-3 text-left text-xs font-mono text-white/30 uppercase tracking-wider hidden lg:table-cell">Created</th>
              <th class="px-6 py-3 text-right text-xs font-mono text-white/30 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let book of books"
                class="border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors">
              <td class="px-6 py-4">
                <a [routerLink]="['/books', book.id]"
                   class="font-display text-white font-semibold hover:text-yellow-400 transition-colors text-sm leading-snug">
                  {{ book.title }}
                </a>
              </td>
              <td class="px-6 py-4 hidden sm:table-cell">
                <span class="text-white/50 text-sm font-sans">{{ book.topic }}</span>
              </td>
              <td class="px-6 py-4 hidden md:table-cell">
                <span class="font-mono text-yellow-400 text-sm">{{ book.chapter_count }}</span>
              </td>
              <td class="px-6 py-4 hidden lg:table-cell">
                <span class="text-white/30 font-mono text-xs">{{ formatDate(book.created_at) }}</span>
              </td>
              <td class="px-6 py-4">
                <div class="flex items-center gap-2 justify-end">
                  <a [routerLink]="['/books', book.id]"
                     class="px-3 py-1.5 text-xs border border-white/10 text-white/60
                            rounded-md hover:border-yellow-400/50 hover:text-yellow-400 transition-all">
                    View
                  </a>
                  <a [href]="api.downloadUrl(book.id)" download
                     class="px-3 py-1.5 text-xs border border-white/10 text-white/60
                            rounded-md hover:border-yellow-400/50 hover:text-yellow-400 transition-all">
                    ↓
                  </a>
                  <button (click)="deleteBook(book.id)"
                          class="px-3 py-1.5 text-xs border border-white/10 text-white/30
                                 rounded-md hover:border-red-400/50 hover:text-red-400 transition-all">
                    ✕
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Error -->
      <div *ngIf="error" class="card p-4 border-red-500/20 bg-red-500/5">
        <p class="text-red-400 text-sm">{{ error }}</p>
      </div>
    </div>
  `
})
export class BooksComponent implements OnInit {
  books: BookMeta[] = [];
  loading = true;
  error = '';

  constructor(public api: ApiService) {}

  ngOnInit() { this.loadBooks(); }

  loadBooks() {
    this.loading = true;
    this.api.listBooks().subscribe({
      next: (r) => { this.books = r.books.reverse(); this.loading = false; },
      error: (e) => { this.error = 'Failed to load books: ' + (e.message || 'Server error'); this.loading = false; }
    });
  }

  deleteBook(id: string) {
    if (!confirm('Delete this book? This cannot be undone.')) return;
    this.api.deleteBook(id).subscribe({
      next: () => this.loadBooks(),
      error: () => alert('Failed to delete book.')
    });
  }

  formatDate(iso: string): string {
    if (!iso) return '—';
    try { return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }); }
    catch { return iso; }
  }
}
