export default function Loader({ label = 'Loading...', fullScreen = false }) {
  const content = (
    <div className="flex flex-col items-center gap-3 text-muted">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-signal" />
      <span className="font-mono text-xs uppercase tracking-wide">{label}</span>
    </div>
  );

  if (fullScreen) {
    return <div className="flex min-h-screen items-center justify-center bg-mist">{content}</div>;
  }
  return <div className="flex items-center justify-center py-12">{content}</div>;
}
