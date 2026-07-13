import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function Navbar() {
  const { user } = useAuth();

  return (
    <header className="border-b border-line bg-mist/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-ink font-mono text-xs font-semibold text-signal">
            M
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-ink">
            MockMate <span className="text-signal">AI</span>
          </span>
        </Link>

        <nav className="flex items-center gap-3">
          {user ? (
            <Link
              to="/dashboard"
              className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink/90"
            >
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-4 py-2 text-sm font-medium text-ink hover:bg-line/60"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-signal px-4 py-2 text-sm font-medium text-ink hover:bg-signal-dark"
              >
                Start practicing
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
