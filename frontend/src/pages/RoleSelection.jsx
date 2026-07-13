import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Loader from '../components/ui/Loader';
import { listResumes } from '../api/resumeApi';
import { startInterview } from '../api/interviewApi';

const DIFFICULTIES = [
  { value: 'easy', label: 'Easy', body: 'Foundational questions, gentler follow-ups.' },
  { value: 'medium', label: 'Medium', body: 'Standard interview pace and depth.' },
  { value: 'hard', label: 'Hard', body: 'Senior-level depth and tougher edge cases.' },
];

export default function RoleSelection() {
  const location = useLocation();
  const navigate = useNavigate();

  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [resumeId, setResumeId] = useState(location.state?.resumeId || '');
  const [jobRole, setJobRole] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [numberOfQuestions, setNumberOfQuestions] = useState(6);

  useEffect(() => {
    async function load() {
      const { data } = await listResumes();
      setResumes(data.resumes);
      if (!resumeId && data.resumes.length > 0) {
        setResumeId(data.resumes[0].id);
      }
      setLoading(false);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedResume = resumes.find((r) => r.id === resumeId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!resumeId || !jobRole.trim()) {
      setError('Please choose a resume and enter a target role.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const { data } = await startInterview({
        resumeId,
        jobRole: jobRole.trim(),
        difficulty,
        numberOfQuestions,
      });
      navigate(`/interview/${data.interview.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not start the interview. Please try again.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Loader label="Loading resumes" />
      </DashboardLayout>
    );
  }

  if (resumes.length === 0) {
    return (
      <DashboardLayout>
        <Card className="flex flex-col items-center gap-3 py-14 text-center">
          <h2 className="font-display text-lg font-semibold text-ink">Upload a resume first</h2>
          <p className="max-w-sm text-sm text-muted">
            MockMate AI builds your interview questions from your resume, so add one to get
            started.
          </p>
          <Link to="/resume" className="mt-2">
            <Button>Upload resume</Button>
          </Link>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <h1 className="font-display text-2xl font-semibold text-ink">Set up your mock interview</h1>
      <p className="mt-1 text-sm text-muted">
        MockMate AI will generate questions tailored to this resume and role.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card className="flex flex-col gap-6">
          <div>
            <label className="text-sm font-medium text-ink">Resume</label>
            <select
              value={resumeId}
              onChange={(e) => setResumeId(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm text-ink focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/30"
            >
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.originalName}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Target job role"
            placeholder="e.g. Senior Frontend Engineer"
            value={jobRole}
            onChange={(e) => setJobRole(e.target.value)}
          />

          {selectedResume?.suggestedRoles?.length > 0 && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Suggested for this resume
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedResume.suggestedRoles.map((role) => (
                  <button
                    type="button"
                    key={role}
                    onClick={() => setJobRole(role)}
                    className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-ink hover:border-signal hover:text-signal-dark"
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-ink">Difficulty</label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {DIFFICULTIES.map((d) => (
                <button
                  type="button"
                  key={d.value}
                  onClick={() => setDifficulty(d.value)}
                  className={`rounded-lg border px-3 py-3 text-left text-sm transition-colors ${
                    difficulty === d.value
                      ? 'border-signal bg-signal/10 text-ink'
                      : 'border-line text-muted hover:border-ink/30'
                  }`}
                >
                  <span className="block font-medium text-ink">{d.label}</span>
                  <span className="mt-0.5 block text-xs">{d.body}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-ink">
              Number of questions: <span className="font-mono">{numberOfQuestions}</span>
            </label>
            <input
              type="range"
              min={3}
              max={12}
              value={numberOfQuestions}
              onChange={(e) => setNumberOfQuestions(Number(e.target.value))}
              className="mt-2 w-full accent-signal"
            />
          </div>

          {error && <p className="text-sm text-alert">{error}</p>}

          <Button type="submit" isLoading={submitting} className="self-start">
            Start interview
            <ArrowRight size={16} />
          </Button>
        </Card>

        <Card className="bg-ink text-white">
          <h2 className="font-display text-base font-semibold">What to expect</h2>
          <ul className="mt-4 space-y-3 text-sm text-white/70">
            <li>You&rsquo;ll answer one question at a time in a chat-style interview.</li>
            <li>Each answer is scored immediately on technical depth, communication, problem solving, and confidence.</li>
            <li>
              At the end you&rsquo;ll get an overall readout, written feedback, and a
              downloadable PDF report.
            </li>
          </ul>
        </Card>
      </form>
    </DashboardLayout>
  );
}
