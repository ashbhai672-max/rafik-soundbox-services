import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { VisitingCardPage } from './components/VisitingCardPage.tsx';
import './index.css';

const isVisitingCardView =
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('card') === 'asif';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>{isVisitingCardView ? <VisitingCardPage /> : <App />}</ErrorBoundary>
);
