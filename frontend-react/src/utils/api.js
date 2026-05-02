import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({ baseURL: API_BASE });

export const generateBook = (topic, chapters, wordsPerChapter) =>
  api.post('/generate-book', { topic, chapters, words_per_chapter: wordsPerChapter }).then(r => r.data);

export const pollJob = (jobId) =>
  api.get(`/jobs/${jobId}`).then(r => r.data);

export const listBooks = () =>
  api.get('/books').then(r => r.data);

export const getBook = (bookId) =>
  api.get(`/books/${bookId}`).then(r => r.data);

export const deleteBook = (bookId) =>
  api.delete(`/books/${bookId}`).then(r => r.data);

export const getStats = () =>
  api.get('/stats').then(r => r.data);

export const downloadUrl = (bookId) => `${API_BASE}/books/${bookId}/download`;
