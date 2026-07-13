import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, FileText, Trash2, ArrowRight, Loader2 } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import { uploadResume, listResumes, deleteResume } from '../api/resumeApi';

export default function ResumeUpload() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const loadResumes = useCallback(async () => {
    const { data } = await listResumes();
    setResumes(data.resumes);
  }, []);

  useEffect(() => {
    loadResumes().finally(() => setLoading(false));
  }, [loadResumes]);

  const handleFile = async (file) => {
    if (!file) return;
    const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(file.type)) {
      setUploadError('Only PDF and DOCX files are supported.');
      return;
    }
    setUploadError('');
    setUploading(true);
    try {
      await uploadResume(file);
      await loadResumes();
    } catch (err) {
      setUploadError(err.response?.data?.message || 'Could not upload that resume.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const handleDelete = async (id) => {
    await deleteResume(id);
    setResumes((prev) => prev.filter((r) => r.id !== id));
  };

  const goToRoleSelection = (resumeId) => {
    navigate('/interview/new', { state: { resumeId } });
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Loader label="Loading resumes" />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <h1 className="font-display text-2xl font-semibold text-ink">Resumes</h1>
      <p className="mt-1 text-sm text-muted">
        Upload a resume so MockMate AI can tailor your mock interview to your real background.
      </p>

      <Card
        className={`mt-6 flex cursor-pointer flex-col items-center gap-3 border-2 border-dashed py-12 text-center transition-colors ${
          isDragging ? 'border-signal bg-signal/5' : 'border-line'
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        {uploading ? (
          <>
            <Loader2 size={28} className="animate-spin text-signal" />
            <p className="text-sm font-medium text-ink">Uploading and analyzing...</p>
          </>
        ) : (
          <>
            <UploadCloud size={28} className="text-signal" />
            <p className="text-sm font-medium text-ink">Drag and drop your resume here</p>
            <p className="text-xs text-muted">or click to browse · PDF or DOCX, up to 5MB</p>
          </>
        )}
      </Card>
      {uploadError && <p className="mt-2 text-sm text-alert">{uploadError}</p>}

      <div className="mt-8 space-y-3">
        {resumes.length === 0 && (
          <p className="text-sm text-muted">No resumes uploaded yet.</p>
        )}

        {resumes.map((resume) => (
          <Card key={resume.id} className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-signal/10 text-signal-dark">
                <FileText size={17} />
              </span>
              <div>
                <p className="font-medium text-ink">{resume.originalName}</p>
                {resume.parseStatus === 'parsed' ? (
                  <>
                    <p className="mt-1 text-sm text-muted">{resume.experienceSummary}</p>
                    {resume.skills?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {resume.skills.slice(0, 8).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full bg-mist px-2.5 py-1 text-xs text-muted"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </>
                ) : resume.parseStatus === 'pending' ? (
                  <p className="mt-1 text-sm text-muted">Analyzing resume...</p>
                ) : (
                  <p className="mt-1 text-sm text-muted">
                    Uploaded. AI analysis is unavailable, but you can still use this resume.
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-shrink-0 items-center gap-2 self-end md:self-center">
              <button
                onClick={() => handleDelete(resume.id)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-alert/10 hover:text-alert"
                aria-label="Delete resume"
              >
                <Trash2 size={16} />
              </button>
              <Button size="sm" onClick={() => goToRoleSelection(resume.id)}>
                Use this resume
                <ArrowRight size={14} />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </DashboardLayout>
  );
}
