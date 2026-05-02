import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const API = 'http://localhost:8000/api';

export interface BookMeta {
  id: string;
  title: string;
  topic: string;
  chapter_count: number;
  created_at: string;
}

export interface BookFull extends BookMeta {
  subtitle: string;
  overview: string;
  total_words: number;
  themes: string[];
  chapters: { title: string; number: number; content: string; word_count: number }[];
  preface: string;
  conclusion: string;
}

export interface Stats {
  total_books: number;
  total_chapters: number;
  api_calls_today: number;
  tokens_used: number;
  avg_generation_time_sec: number;
  recent_activity: { event: string; time: string }[];
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  getStats(): Observable<Stats> {
    return this.http.get<Stats>(`${API}/stats`);
  }

  listBooks(): Observable<{ books: BookMeta[] }> {
    return this.http.get<{ books: BookMeta[] }>(`${API}/books`);
  }

  getBook(id: string): Observable<BookFull> {
    return this.http.get<BookFull>(`${API}/books/${id}`);
  }

  deleteBook(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${API}/books/${id}`);
  }

  downloadUrl(id: string): string {
    return `${API}/books/${id}/download`;
  }
}
