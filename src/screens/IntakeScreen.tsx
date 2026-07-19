import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, ChevronDown, FileSearch, LockKeyhole, ScanSearch, Sparkles } from 'lucide-react';
import { createPrep } from '../lib/api';
import type { PrepResponse } from '../types';
import { FileDrop } from '../components/FileDrop';
import { ParticleField } from '../components/ParticleField';
import { Brand } from '../components/Brand';

const SAMPLE_RESUME = `Aarav Mehta
Backend Engineer

EXPERIENCE
Cloudscale Labs — Software Engineer, 2022–Present
- Built Node.js services supporting 2 million requests per day.
- Reduced checkout latency by 38% by redesigning the Redis caching layer.
- Led migration of six services from a monolith to Kubernetes.
- Mentored three graduate engineers and owned incident reviews.

Brightpath — Junior Developer, 2020–2022
- Shipped internal APIs in TypeScript and PostgreSQL.
- Improved automated test coverage from 54% to 82%.

SKILLS
TypeScript, Node.js, PostgreSQL, Redis, Kubernetes, AWS, Docker, REST APIs, system design`;

const SAMPLE_JOB = `Senior Backend Engineer — Vercel
We are looking for an engineer to design reliable distributed systems used by millions of developers. You will own services end to end, improve latency and availability, and partner across product and infrastructure teams.

Requirements: 5+ years backend engineering experience; TypeScript or Go; distributed systems; PostgreSQL; cloud infrastructure; observability; incident response; strong written communication. Experience with edge computing, queues, or high-scale developer platforms is a plus.`;

const PREP_STEPS = [
  ['Reading your evidence', 'Extracting claims, scope, and measurable outcomes'],
  ['Mapping the hiring bar', 'Matching role language to demonstrated experience'],
  ['Researching the room', 'Grounding the interview plan in current sources'],
  ['Building your pressure test', 'Creating an interviewer and candidate-specific probes'],
];

interface IntakeProps {
  onPrepared: (data: PrepResponse) => void;
  aiConfigured: boolean | null;
}

export function IntakeScreen({ onPrepared, aiConfigured }: IntakeProps) {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jobFile, setJobFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState('');
  const [jobText, setJobText] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [showPaste, setShowPaste] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');

  const ready = useMemo(
    () => Boolean((resumeFile || resumeText.trim().length > 80) && (jobFile || jobText.trim().length > 60 || role.trim())),
    [jobFile, jobText, resumeFile, resumeText, role],
  );

  useEffect(() => {
    if (!loading) return;
    setStep(0);
    const timer = window.setInterval(() => setStep((current) => Math.min(PREP_STEPS.length - 1, current + 1)), 2700);
    return () => window.clearInterval(timer);
  }, [loading]);

  const loadSample = () => {
    setResumeFile(null);
    setJobFile(null);
    setResumeText(SAMPLE_RESUME);
    setJobText(SAMPLE_JOB);
    setRole('Senior Backend Engineer');
    setCompany('Vercel');
    setShowPaste(true);
    setError('');
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!ready || loading) return;
    setError('');
    setLoading(true);
    const form = new FormData();
    if (resumeFile) form.append('resumeFile', resumeFile);
    if (jobFile) form.append('jobFile', jobFile);
    form.append('resumeText', resumeText);
    form.append('jobText', jobText);
    form.append('role', role);
    form.append('company', company);
    try {
      const data = await createPrep(form);
      onPrepared(data);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'The briefing could not be created.');
      setLoading(false);
    }
  };

  return (
    <main className="intake-screen">
      <ParticleField />
      <div className="ambient ambient--one" />
      <div className="ambient ambient--two" />
      <header className="landing-nav">
        <Brand />
        <div className="landing-nav__right">
          <span className="privacy-pill"><LockKeyhole size={13} /> Files stay in this session</span>
          <span className={`system-pill ${aiConfigured === false ? 'system-pill--warn' : ''}`}>
            <i /> {aiConfigured === null ? 'Checking lab' : aiConfigured ? 'AI lab online' : 'Fallback ready'}
          </span>
        </div>
      </header>

      <section className="intake-hero">
        <motion.div className="intake-hero__copy" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .75 }}>
          <span className="kicker"><ScanSearch size={14} /> ROLE-SPECIFIC INTERVIEW INTELLIGENCE</span>
          <h1>Don’t rehearse.<br /><em>Read the room.</em></h1>
          <p>Hotseat turns your real résumé and target role into a researched match map, an adaptive interview, and the verdict a hiring panel would give when you leave.</p>
          <div className="hero-proof">
            <div><strong>01</strong><span>Evidence mapped</span></div>
            <div><strong>02</strong><span>Pressure tested</span></div>
            <div><strong>03</strong><span>Panel estimated</span></div>
          </div>
        </motion.div>

        <motion.form className="intake-card glass-card" onSubmit={submit} initial={{ opacity: 0, y: 24, scale: .985 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .8, delay: .12 }}>
          <div className="intake-card__header">
            <div>
              <span className="mono-label">BUILD YOUR CASE FILE</span>
              <h2>What are you walking into?</h2>
            </div>
            <span className="case-number">CASE / 001</span>
          </div>

          <div className="field-row">
            <label className="field">
              <span>Target role</span>
              <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Product Designer" autoComplete="organization-title" />
            </label>
            <label className="field">
              <span>Company <small>optional</small></span>
              <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. Stripe" autoComplete="organization" />
            </label>
          </div>

          <div className="drop-grid">
            <FileDrop eyebrow="YOUR EVIDENCE" label="Upload résumé" file={resumeFile} onFile={setResumeFile} />
            <FileDrop eyebrow="THE HIRING BAR" label="Upload job description" file={jobFile} onFile={setJobFile} />
          </div>

          <label className="field field--area job-text-field">
            <span>Job description text <small>{jobFile ? 'optional — file attached' : 'paste here or upload above'}</small></span>
            <textarea value={jobText} onChange={(e) => setJobText(e.target.value)} placeholder="Paste the job description here — this works with an uploaded résumé PDF." />
          </label>

          <button className="paste-toggle" type="button" onClick={() => setShowPaste((value) => !value)}>
            <span>Need to paste your résumé instead?</span><ChevronDown size={15} className={showPaste ? 'rotate' : ''} />
          </button>

          <AnimatePresence initial={false}>
            {showPaste && (
              <motion.div className="paste-grid paste-grid--single" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                <label className="field field--area">
                  <span>Résumé text</span>
                  <textarea value={resumeText} onChange={(e) => setResumeText(e.target.value)} placeholder="Paste your résumé if you are not uploading a file…" />
                </label>
              </motion.div>
            )}
          </AnimatePresence>

          {error && <div className="form-error" role="alert">{error}</div>}

          <div className="intake-card__footer">
            <button className="text-button" type="button" onClick={loadSample}><Sparkles size={14} /> Load a sample case</button>
            <button className="primary-button" type="submit" disabled={!ready || loading}>
              {loading ? 'Building briefing…' : 'Build my briefing'} <ArrowRight size={17} />
            </button>
          </div>
          <div className="secure-note"><LockKeyhole size={12} /> OpenAI processes analysis requests; Hotseat does not persist your files.</div>
        </motion.form>
      </section>

      <footer className="landing-footer">
        <span>HOTSEAT / PRIVATE BETA</span>
        <span>TAKE THE HOT SEAT BEFORE IT COUNTS.</span>
      </footer>

      <AnimatePresence>
        {loading && (
          <motion.div className="prep-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="prep-console">
              <div className="prep-console__radar"><FileSearch size={24} /><i /><i /><i /></div>
              <span className="mono-label">HOTSEAT RESEARCH AGENT</span>
              <h2>Your panel is reading the file.</h2>
              <p>We’re separating demonstrated evidence from résumé language, then grounding the room in the role.</p>
              <div className="prep-steps">
                {PREP_STEPS.map(([title, description], index) => (
                  <div className={`prep-step ${index < step ? 'prep-step--done' : ''} ${index === step ? 'prep-step--active' : ''}`} key={title}>
                    <span className="prep-step__marker">{index < step ? <Check size={13} /> : String(index + 1).padStart(2, '0')}</span>
                    <div><strong>{title}</strong><small>{description}</small></div>
                    {index === step && <span className="prep-step__pulse" />}
                  </div>
                ))}
              </div>
              <button type="button" className="text-button prep-cancel" onClick={() => window.location.reload()}>Cancel</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
