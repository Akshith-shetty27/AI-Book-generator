import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard.component';
import { BooksComponent } from './components/books.component';
import { BookDetailComponent } from './components/book-detail.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'books', component: BooksComponent },
  { path: 'books/:id', component: BookDetailComponent },
];
