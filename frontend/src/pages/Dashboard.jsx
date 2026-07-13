import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mic, Target, TrendingUp, TrendingDown } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import ScoreRing from '../components/ui/ScoreRing';
import StatCard from '../components/dashboard/StatCard';
import ScoreTrendChart from '../components/dashboard/ScoreTrendChart';
import HistoryTable from '../components/dashboard/HistoryTable';
import { fetchAnalytics } from '../api/dashboardApi';
import { listInterviews } from '../api/interviewApi';
import { useAuth } from '../hooks/useAuth';

const AXIS_LABELS = {
  technical: 'Technical',
  communication: 'Communication',
  problemSolving: 'Problem solving',
  confidence: 'Confidence',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [analyticsRes, interviewsRes] = await Promise.all([
          fetchAnalytics(),
          listInterviews(),
        ]);
        setAnalytics(analyticsRes.data.analytics);
        setInterviews(interviewsRes.data.interviews);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <Loader label="Loading dashboard" />
      </DashboardLayout>
    );
  }

  const hasData = analytics && analytics.totalInterviews > 0;

  return (
    <DashboardLayout>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-muted">Here&rsquo;s how your practice is going.</p>
        </div>
        <Link to="/interview/new">
          <Button>
            <Mic size={16} />
            Start new interview
          </Button>
        </Link>
      </div>

      {!hasData ? (
        <Card className="mt-8 flex flex-col items-center gap-3 py-14 text-center">
          <Target size={28} className="text-signal" />
          <h2 className="font-display text-lg font-semibold text-ink">
            No completed interviews yet
          </h2>
          <p className="max-w-sm text-sm text-muted">
            Upload a resume and run your first mock interview to start seeing your scores
            and trends here.
          </p>
          <Link to="/resume" className="mt-2">
            <Button>Upload your resume</Button>
          </Link>
        </Card>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="flex items-center gap-4">
              <ScoreRing value={analytics.overallAverage} size={72} strokeWidth={7} color="#E8A33D" trackColor="#F2F4F7" />
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted">
                  Average readiness
                </p>
                <p className="font-mono text-xl font-semibold text-ink">
                  {analytics.overallAverage}/100
                </p>
              </div>
            </Card>
            <StatCard label="Completed interviews" value={analytics.totalInterviews} icon={Mic} />
            <StatCard
              label="Strongest area"
              value={AXIS_LABELS[analytics.strongestArea] || '-'}
              icon={TrendingUp}
              accent="text-ready"
            />
            <StatCard
              label="Focus area"
              value={AXIS_LABELS[analytics.weakestArea] || '-'}
              icon={TrendingDown}
              accent="text-alert"
            />
          </div>

          <Card className="mt-6">
            <h2 className="font-display text-base font-semibold text-ink">Score trend</h2>
            <p className="text-sm text-muted">Across your completed mock interviews.</p>
            <div className="mt-4">
              <ScoreTrendChart data={analytics.trend} />
            </div>
          </Card>
        </>
      )}

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-ink">Recent interviews</h2>
          <Link to="/history" className="text-xs font-medium text-signal-dark hover:underline">
            View all
          </Link>
        </div>
        <HistoryTable interviews={interviews.slice(0, 5)} />
      </div>
    </DashboardLayout>
  );
}
