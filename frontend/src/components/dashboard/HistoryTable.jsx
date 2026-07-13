import { Link } from 'react-router-dom';
import { ArrowRight, Trash2 } from 'lucide-react';

const STATUS_STYLES = {
  completed: 'bg-ready/10 text-ready',
  'in-progress': 'bg-signal/10 text-signal-dark',
  abandoned: 'bg-alert/10 text-alert',
};

export default function HistoryTable({ interviews, onDelete }) {
  if (!interviews || interviews.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line p-8 text-center text-sm text-muted">
        No interviews yet. Start your first mock interview to see it here.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface shadow-card">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-5 py-3 font-medium">Role</th>
            <th className="px-5 py-3 font-medium">Difficulty</th>
            <th className="px-5 py-3 font-medium">Status</th>
            <th className="px-5 py-3 font-medium">Overall</th>
            <th className="px-5 py-3 font-medium">Date</th>
            <th className="px-5 py-3" />
          </tr>
        </thead>
        <tbody>
          {interviews.map((interview) => (
            <tr key={interview.id} className="border-b border-line last:border-0">
              <td className="px-5 py-3.5 font-medium text-ink">{interview.jobRole}</td>
              <td className="px-5 py-3.5 capitalize text-muted">{interview.difficulty}</td>
              <td className="px-5 py-3.5">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${STATUS_STYLES[interview.status]}`}
                >
                  {interview.status.replace('-', ' ')}
                </span>
              </td>
              <td className="px-5 py-3.5 font-mono text-ink">
                {interview.status === 'completed' ? `${interview.overallScores.overall}/100` : '-'}
              </td>
              <td className="px-5 py-3.5 text-muted">
                {new Date(interview.completedAt || interview.startedAt).toLocaleDateString()}
              </td>
              <td className="px-5 py-3.5 text-right">
                <div className="flex items-center justify-end gap-3">
                  <Link
                    to={
                      interview.status === 'completed'
                        ? `/interview/${interview.id}/result`
                        : `/interview/${interview.id}`
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-signal-dark hover:underline"
                  >
                    View <ArrowRight size={13} />
                  </Link>
                  {onDelete && (
                    <button
                      onClick={() => onDelete(interview.id)}
                      className="text-muted hover:text-alert"
                      aria-label="Delete interview"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
