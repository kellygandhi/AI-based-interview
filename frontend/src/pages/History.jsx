import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import Loader from '../components/ui/Loader';
import Button from '../components/ui/Button';
import HistoryTable from '../components/dashboard/HistoryTable';
import { listInterviews, deleteInterview } from '../api/interviewApi';

export default function History() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listInterviews()
      .then(({ data }) => setInterviews(data.interviews))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    await deleteInterview(id);
    setInterviews((prev) => prev.filter((i) => i.id !== id));
  };

  return (
    <DashboardLayout>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Interview history</h1>
          <p className="mt-1 text-sm text-muted">Every mock interview you&rsquo;ve taken, in one place.</p>
        </div>
        <Link to="/interview/new">
          <Button>New interview</Button>
        </Link>
      </div>

      <div className="mt-6">
        {loading ? <Loader label="Loading history" /> : <HistoryTable interviews={interviews} onDelete={handleDelete} />}
      </div>
    </DashboardLayout>
  );
}
