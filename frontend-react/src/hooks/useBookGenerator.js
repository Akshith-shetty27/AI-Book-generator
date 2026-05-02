import { useState, useRef, useCallback } from 'react';
import { generateBook, pollJob, getBook } from '../utils/api';

const POLL_INTERVAL = 2000;

export function useBookGenerator() {
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [book, setBook] = useState(null);
  const [error, setError] = useState('');
  const pollRef = useRef(null);

  const stopPolling = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  const generate = useCallback(async (topic, chapters, wordsPerChapter) => {
    setStatus('loading');
    setProgress(0);
    setMessage('Starting book generation...');
    setBook(null);
    setError('');

    try {
      const { job_id } = await generateBook(topic, chapters, wordsPerChapter);

      pollRef.current = setInterval(async () => {
        try {
          const job = await pollJob(job_id);
          setProgress(job.progress);
          setMessage(job.message);

          if (job.status === 'done') {
            stopPolling();
            const fullBook = await getBook(job.book_id);
            setBook(fullBook);
            setStatus('done');
          } else if (job.status === 'error') {
            stopPolling();
            setError(job.error || 'Unknown error occurred');
            setStatus('error');
          }
        } catch (e) {
          stopPolling();
          setError('Lost connection to server. Please try again.');
          setStatus('error');
        }
      }, POLL_INTERVAL);
    } catch (e) {
      const msg = e?.response?.data?.detail || e.message || 'Failed to start generation';
      setError(msg);
      setStatus('error');
    }
  }, []);

  const reset = useCallback(() => {
    stopPolling();
    setStatus('idle');
    setProgress(0);
    setMessage('');
    setBook(null);
    setError('');
  }, []);

  return { status, progress, message, book, error, generate, reset };
}
