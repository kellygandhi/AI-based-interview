import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ChevronLeft, CheckCircle2 } from 'lucide-react';
import ChatBubble from '../components/interview/ChatBubble';
import ChatInput from '../components/interview/ChatInput';
import Loader from '../components/ui/Loader';
import Button from '../components/ui/Button';
import { getInterview, submitAnswer } from '../api/interviewApi';

export default function InterviewChat() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [justCompleted, setJustCompleted] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await getInterview(id);
        if (data.interview.status === 'completed') {
          navigate(`/interview/${id}/result`, { replace: true });
          return;
        }
        setInterview(data.interview);
      } catch (_err) {
        setError('Could not load this interview.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, navigate]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [interview, sending]);

  const currentQuestion = interview?.questions.find((q) => q.answerText === null) || null;
  const answeredQuestions = interview?.questions.filter((q) => q.answerText !== null) || [];

  const handleAnswer = async (answerText) => {
    if (!currentQuestion) return;
    setSending(true);
    setError('');
    try {
      const { data } = await submitAnswer(id, {
        questionIndex: currentQuestion.index,
        answerText,
      });

      setInterview((prev) => {
        const updated = { ...prev, questions: prev.questions.map((q) => ({ ...q })) };
        const target = updated.questions.find((q) => q.index === currentQuestion.index);
        target.answerText = answerText;
        target.evaluation = data.evaluation;
        if (data.isComplete) {
          updated.status = 'completed';
          updated.overallScores = data.overallScores;
        }
        return updated;
      });

      if (data.isComplete) setJustCompleted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit that answer. Please try again.');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <Loader fullScreen label="Loading interview" />;

  if (error && !interview) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink text-white">
        <p>{error}</p>
      </div>
    );
  }

  const totalQuestions = interview.questions.length;
  const answeredCount = answeredQuestions.length;
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);

  return (
    <div className="flex min-h-screen flex-col bg-ink text-white">
      <header className="flex items-center justify-between border-b border-white/10 px-5 py-4 md:px-8">
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="text-white/50 hover:text-white">
            <ChevronLeft size={20} />
          </Link>
          <div>
            <p className="text-sm font-medium">{interview.jobRole}</p>
            <p className="text-xs capitalize text-white/50">{interview.difficulty} difficulty</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-mono text-xs text-white/60">
            Q {Math.min(answeredCount + 1, totalQuestions)} / {totalQuestions}
          </p>
          <div className="mt-1 h-1.5 w-32 rounded-full bg-white/10">
            <div
              className="h-1.5 rounded-full bg-signal transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </header>

      <div ref={scrollRef} className="scrollbar-thin flex-1 space-y-5 overflow-y-auto px-5 py-6 md:px-8">
        {answeredQuestions.map((q) => (
          <div key={q.index} className="space-y-3">
            <ChatBubble role="ai">{q.questionText}</ChatBubble>
            <ChatBubble role="user">{q.answerText}</ChatBubble>
            {q.evaluation && (
              <div className="ml-11 flex flex-wrap gap-2 font-mono text-[11px] text-white/50">
                <span>Technical {q.evaluation.technicalScore}</span>
                <span>· Communication {q.evaluation.communicationScore}</span>
                <span>· Problem solving {q.evaluation.problemSolvingScore}</span>
                <span>· Confidence {q.evaluation.confidenceScore}</span>
              </div>
            )}
          </div>
        ))}

        {currentQuestion && <ChatBubble role="ai">{currentQuestion.questionText}</ChatBubble>}

        {sending && (
          <ChatBubble role="ai" meta="Evaluating your answer...">
            <span className="inline-flex gap-1">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/60 [animation-delay:-0.2s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/60 [animation-delay:-0.1s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/60" />
            </span>
          </ChatBubble>
        )}

        {justCompleted && (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] py-8 text-center">
            <CheckCircle2 size={28} className="text-ready" />
            <p className="font-display text-lg font-semibold">Interview complete</p>
            <p className="max-w-sm text-sm text-white/60">
              Nice work. Your full readout, written feedback, and downloadable report are ready.
            </p>
            <Button onClick={() => navigate(`/interview/${id}/result`)}>View results</Button>
          </div>
        )}
      </div>

      {!justCompleted && (
        <div className="border-t border-white/10 px-5 py-4 md:px-8">
          {error && <p className="mb-2 text-sm text-alert">{error}</p>}
          <ChatInput onSubmit={handleAnswer} disabled={sending || !currentQuestion} />
        </div>
      )}
    </div>
  );
}
