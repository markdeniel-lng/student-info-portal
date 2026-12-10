import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <main className="center-page">
      <p className="big-code">404</p>
      <h1>Page not found</h1>
      <p className="muted">The page you are looking for does not exist or was moved.</p>
      <Link to="/dashboard" className="btn btn--primary btn--md">Go to dashboard</Link>
    </main>
  );
}
