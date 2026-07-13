import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-mist text-center">
      <span className="font-mono text-sm text-signal-dark">404</span>
      <h1 className="font-display text-2xl font-semibold text-ink">Page not found</h1>
      <p className="text-sm text-muted">That page doesn&rsquo;t exist or may have moved.</p>
      <Link to="/" className="mt-2 rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white">
        Back to home
      </Link>
    </div>
  );
}
