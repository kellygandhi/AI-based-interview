import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Download, CheckCircle2, ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import ScoreRing from '../components/ui/ScoreRing';
import { getInterview } from '../api/interviewApi';
import { downloadInterviewReport } from '../api/reportApi';

const AXES = [
  { key: 'technical', label: 'Technical', color: '#2F8FAE' },
  { key: 'communication', label: 'Communication', color: '#E8A33D' },
  { key: 'problemSolving', label: 'Problem solving', color: '#6E62C9' },
  { key: 'confidence', label: 'Confidence', color: '#D9685A' },
];

export default function InterviewResult() {
  const { id } = useParams();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  useEffect(() => {
    async function load() {
      const { data } = await getInterview(id);
      setInterview(data.interview);
      setLoading(false);
    }
    load();
  }, [id]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadInterviewReport(id);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Loader label="Loading results" />
      </DashboardLayout>
    );
  }

  const { overallScores, jobRole, questions } = interview;

  return (
    <DashboardLayout>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wide text-signal-dark">Interview readout</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-ink">{jobRole}</h1>
          <p className="mt-1 text-sm text-muted">
            Completed {new Date(interview.completedAt).toLocaleString()}
          </p>
        </div>
        <Button onClick={handleDownload} isLoading={downloading} variant="dark">
          <Download size={16} />
          Download PDF report
        </Button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card className="flex flex-col items-center justify-center text-center">
          <ScoreRing
            value={overallScores.overall}
            size={140}
            strokeWidth={11}
            color="#E8A33D"
            trackColor="#F2F4F7"
            label={overallScores.overall}
            sublabel="Overall readiness"
            labelClassName="text-3xl text-ink"
          />
        </Card>

        <Card>
          <h2 className="font-display text-base font-semibold text-ink">Score breakdown</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {AXES.map((axis) => (
              <div key={axis.key} className="flex items-center gap-4">
                <ScoreRing
                  value={overallScores[axis.key]}
                  size={64}
                  strokeWidth={6}
                  color={axis.color}
                  trackColor="#F2F4F7"
                  label={overallScores[axis.key]}
                  labelClassName="text-sm text-ink"
                />
                <span className="text-sm font-medium text-ink">{axis.label}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <h2 className="font-display text-base font-semibold text-ink">Overall feedback</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">{interview.overallFeedback}</p>
      </Card>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card>
          <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-ink">
            <CheckCircle2 size={16} className="text-ready" />
            Key strengths
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {interview.strengths?.length ? (
              interview.strengths.map((s) => (
                <li key={s} className="flex gap-2">
                  <span className="text-ready">+</span> {s}
                </li>
              ))
            ) : (
              <li>No specific strengths noted.</li>
            )}
          </ul>
        </Card>

        <Card>
          <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-ink">
            <ArrowUpRight size={16} className="text-signal-dark" />
            Areas to improve
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {interview.improvements?.length ? (
              interview.improvements.map((s) => (
                <li key={s} className="flex gap-2">
                  <span className="text-signal-dark">→</span> {s}
                </li>
              ))
            ) : (
              <li>No specific improvements noted.</li>
            )}
          </ul>
        </Card>
      </div>

      <div className="mt-8">
        <button
          onClick={() => setShowTranscript((s) => !s)}
          className="flex items-center gap-2 text-sm font-medium text-ink hover:text-signal-dark"
        >
          {showTranscript ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          {showTranscript ? 'Hide' : 'Show'} full question-by-question transcript
        </button>

        {showTranscript && (
          <div className="mt-4 space-y-4">
            {questions.map((q, i) => (
              <Card key={q.index}>
                <p className="text-xs font-medium uppercase tracking-wide text-signal-dark">
                  Question {i + 1} · {q.type}
                </p>
                <p className="mt-2 font-medium text-ink">{q.questionText}</p>
                <p className="mt-2 text-sm text-muted">{q.answerText || '(skipped)'}</p>
                {q.evaluation && (
                  <>
                    <div className="mt-3 flex flex-wrap gap-3 font-mono text-xs text-muted">
                      <span>Technical {q.evaluation.technicalScore}</span>
                      <span>Communication {q.evaluation.communicationScore}</span>
                      <span>Problem solving {q.evaluation.problemSolvingScore}</span>
                      <span>Confidence {q.evaluation.confidenceScore}</span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-ink">{q.evaluation.feedback}</p>
                  </>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>

      <div className="mt-8 flex gap-3">
        <Link to="/interview/new">
          <Button variant="outline">Practice again</Button>
        </Link>
        <Link to="/dashboard">
          <Button variant="ghost">Back to dashboard</Button>
        </Link>
      </div>
    </DashboardLayout>
  );
}
