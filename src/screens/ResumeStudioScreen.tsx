import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Download,
  FileCode2,
  FileText,
  LayoutTemplate,
  LoaderCircle,
  Printer,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { PrepResponse, ResumeTemplateId, TailoredResume } from '../types';
import { tailorResume } from '../lib/api';
import { downloadText, printResume, safeFilename } from '../lib/utils';
import { Brand } from '../components/Brand';
import { ParticleField } from '../components/ParticleField';

interface ResumeStudioProps {
  prep: PrepResponse;
  tailored: TailoredResume | null;
  onTailored: (resume: TailoredResume) => void;
  onBack: () => void;
}

type ResumeTab = 'preview' | 'markdown' | 'latex';

const TEMPLATE_CHOICES: Array<{ id: ResumeTemplateId; name: string; tagline: string; badge: string }> = [
  { id: 'research_compact', name: 'Research Compact', tagline: 'Dense, technical, achievement-led', badge: 'YOUR STYLE' },
  { id: 'modern_classic', name: 'Modern Classic', tagline: 'More air, restrained color, executive polish', badge: 'POLISHED' },
  { id: 'minimal_ats', name: 'Minimal ATS', tagline: 'Maximum parsing reliability and clarity', badge: 'SAFEST' },
  { id: 'cascade_teal', name: 'Cascade', tagline: 'Designed serif with a restrained teal signal', badge: 'DESIGNED' },
  { id: 'sterling_finance', name: 'Sterling', tagline: 'Compact finance and consulting one-pager', badge: 'FINANCE' },
  { id: 'folio_academic', name: 'Folio', tagline: 'Research-led academic hierarchy', badge: 'ACADEMIC' },
];

export function ResumeStudioScreen({ prep, tailored, onTailored, onBack }: ResumeStudioProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<ResumeTab>('preview');
  const [markdown, setMarkdown] = useState(tailored?.markdown || '');
  const [generationStep, setGenerationStep] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState<ResumeTemplateId>(() => recommendTemplate(prep.brief.role));

  useEffect(() => { if (tailored) setMarkdown(tailored.markdown); }, [tailored]);
  useEffect(() => {
    if (!loading) return;
    setGenerationStep(0);
    const timer = window.setInterval(() => setGenerationStep((value) => Math.min(3, value + 1)), 1700);
    return () => window.clearInterval(timer);
  }, [loading]);

  const generate = async () => {
    setError('');
    setLoading(true);
    try {
      const result = await tailorResume({
        resumeText: prep.documents.resumeText,
        jobText: prep.documents.jobText,
        role: prep.brief.role,
        company: prep.brief.company,
        match: prep.match,
      });
      onTailored(result);
      setMarkdown(result.markdown);
      setTab('preview');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'The tailored résumé could not be created.');
    } finally {
      setLoading(false);
    }
  };

  const filename = safeFilename(`${prep.brief.role}-${prep.brief.company || 'resume'}`);
  const activeTemplate = tailored?.latexTemplates?.find((template) => template.id === selectedTemplate);
  const activeLatex = activeTemplate?.latex || tailored?.latex || '';

  return (
    <main className="resume-studio workspace-screen">
      <ParticleField intensity={.14} subtle />
      <header className="workspace-nav">
        <button type="button" className="back-button" onClick={onBack}><ArrowLeft size={15} /> Back</button>
        <Brand compact />
        <span className="privacy-pill"><ShieldCheck size={13} /> Truth-preserving rewrite</span>
      </header>

      <section className="studio-header section-wrap">
        <div><span className="kicker"><FileCode2 size={14} /> RÉSUMÉ SIGNAL STUDIO</span><h1>Make the evidence impossible to miss.</h1><p>Tailored for <strong>{prep.brief.role}</strong>{prep.brief.company && <> at <strong>{prep.brief.company}</strong></>}. One column, selectable text, no fabricated claims.</p></div>
        {tailored && <div className="studio-actions">
          <button type="button" className="secondary-button" onClick={() => downloadText(markdown, `${filename}.md`, 'text/markdown')}><Download size={15} /> Markdown</button>
          <button type="button" className="secondary-button" onClick={() => downloadText(activeLatex, `${filename}-${selectedTemplate}.tex`, 'application/x-tex')}><FileCode2 size={15} /> Download .tex</button>
          <button type="button" className="primary-button" onClick={() => printResume(markdown, tailored.title, selectedTemplate)}><Printer size={15} /> Print / save PDF</button>
        </div>}
      </section>

      {!tailored && !loading && (
        <section className="studio-empty section-wrap">
          <div className="studio-empty__signal">
            <span className="mono-label">CURRENT SIGNAL</span>
            <strong>{prep.match.score}</strong>
            <i>/100 ROLE FIT</i>
          </div>
          <div className="studio-empty__body glass-card">
            <span className="mono-label">THE REWRITE CONTRACT</span>
            <h2>Stronger framing. Same facts.</h2>
            <div className="rewrite-contract">
              <p><Check size={14} /> Reorders evidence around the role’s actual requirements</p>
              <p><Check size={14} /> Preserves names, dates, employers, metrics, and credentials</p>
              <p><Check size={14} /> Uses a one-column LaTeX format with standard headings</p>
              <p><Check size={14} /> Shows every material change and why it was made</p>
            </div>
            <TemplatePicker value={selectedTemplate} onChange={setSelectedTemplate} compact />
            {error && <div className="form-error">{error}</div>}
            <button type="button" className="primary-button primary-button--large" onClick={generate}><Sparkles size={17} /> Generate truthful tailored résumé</button>
          </div>
          <aside className="studio-gap-list">
            <span className="mono-label">HIGH-VALUE GAPS</span>
            {prep.match.missingSkills.slice(0, 5).map((gap) => <div key={gap.skill}><i className={`severity-dot severity-dot--${gap.importance === 'critical' ? 'high' : gap.importance === 'important' ? 'medium' : 'low'}`} /><span><strong>{gap.skill}</strong><small>{gap.advice}</small></span></div>)}
          </aside>
        </section>
      )}

      {loading && (
        <section className="studio-loading section-wrap">
          <div className="studio-loading__orb"><LoaderCircle className="spin" size={27} /></div>
          <span className="mono-label">REBUILDING THE SIGNAL</span>
          <h2>{['Auditing facts and claims', 'Mapping proof to requirements', 'Rewriting for evidence density', 'Rendering the LaTeX source'][generationStep]}</h2>
          <div className="studio-loading__track"><motion.i animate={{ width: `${(generationStep + 1) * 25}%` }} /></div>
          <p>No new claims are being introduced.</p>
        </section>
      )}

      {tailored && !loading && (
        <section className="studio-workspace section-wrap">
          <aside className="change-ledger glass-card">
            <div className="card-heading"><div><span className="mono-label">CHANGE LEDGER</span><h2>What moved, and why</h2></div><span>{tailored.changeLog.length}</span></div>
            <div className="change-list">
              {tailored.changeLog.map((change, index) => (
                <div className="change-item" key={`${change.section}-${index}`}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <div><i>{change.section}</i><strong>{change.change}</strong><small>{change.reason}</small></div>
                </div>
              ))}
            </div>
            <div className="keyword-additions"><span className="mono-label">KEYWORDS STRENGTHENED</span><div>{tailored.keywordsAdded.map((keyword) => <i key={keyword}>{keyword}</i>)}</div></div>
            <div className="truth-guard"><ShieldCheck size={16} /><p><strong>Factual guardrail</strong>{tailored.factualGuardrail}</p></div>
            <button type="button" className="text-button regenerate" onClick={generate}><RefreshCw size={14} /> Regenerate from original</button>
          </aside>

          <div className="resume-editor">
            <TemplatePicker value={selectedTemplate} onChange={setSelectedTemplate} />
            <div className="resume-tabs">
              <button type="button" className={tab === 'preview' ? 'active' : ''} onClick={() => setTab('preview')}><FileText size={14} /> Preview</button>
              <button type="button" className={tab === 'markdown' ? 'active' : ''} onClick={() => setTab('markdown')}>Markdown</button>
              <button type="button" className={tab === 'latex' ? 'active' : ''} onClick={() => setTab('latex')}><FileCode2 size={14} /> LaTeX</button>
              <span>ATS-safe / 1 column / selectable text</span>
            </div>
            <AnimatePresence mode="wait">
              {tab === 'preview' && <motion.div className={`resume-paper resume-paper--${selectedTemplate}`} key={`preview-${selectedTemplate}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><ResumePreview markdown={markdown} template={selectedTemplate} /></motion.div>}
              {tab === 'markdown' && <motion.div className="code-editor" key="markdown" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><div><span>resume.md</span><small>Editable · preview updates live</small></div><textarea value={markdown} onChange={(event) => setMarkdown(event.target.value)} spellCheck /></motion.div>}
              {tab === 'latex' && <motion.div className="code-editor code-editor--latex" key={`latex-${selectedTemplate}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><div><span>{selectedTemplate}.tex</span><small>Single-file · pdfLaTeX / Overleaf · Unicode extraction enabled</small></div><textarea value={activeLatex} readOnly spellCheck={false} /></motion.div>}
            </AnimatePresence>
          </div>
        </section>
      )}
    </main>
  );
}

function TemplatePicker({ value, onChange, compact = false }: { value: ResumeTemplateId; onChange: (value: ResumeTemplateId) => void; compact?: boolean }) {
  return (
    <div className={`template-picker ${compact ? 'template-picker--compact' : ''}`}>
      <div className="template-picker__heading"><LayoutTemplate size={14} /><span><strong>Choose the document system</strong><small>Content stays identical; typography and density change.</small></span></div>
      <div className="template-picker__grid">
        {TEMPLATE_CHOICES.map((template) => (
          <button type="button" className={value === template.id ? 'active' : ''} onClick={() => onChange(template.id)} key={template.id}>
            <span>{template.badge}</span><strong>{template.name}</strong><small>{template.tagline}</small><i />
          </button>
        ))}
      </div>
    </div>
  );
}

function ResumePreview({ markdown, template }: { markdown: string; template: ResumeTemplateId }) {
  const document = orderPreviewSections(parsePreviewDocument(markdown), template);
  return <div className="resume-document">
    <header className="resume-document__header">
      <h1><InlineMarkdown text={document.name} /></h1>
      {document.contact.length > 0 && <div className="resume-contact">{document.contact.map((item) => <span key={item}>{item}</span>)}</div>}
    </header>
    {document.sections.map((section, sectionIndex) => (
      <section className="resume-document__section" key={`${section.title}-${sectionIndex}`}>
        <h2><InlineMarkdown text={section.title} /></h2>
        {section.entries.map((entry, entryIndex) => {
          const heading = splitPreviewEntry(entry.heading);
          return <div className="resume-entry" key={`${entry.heading}-${entryIndex}`}>
            {entry.heading && <div className="resume-entry__head"><div><strong><InlineMarkdown text={heading.primary} /></strong>{heading.secondary && <em><InlineMarkdown text={heading.secondary} /></em>}</div>{heading.meta && <time>{heading.meta}</time>}</div>}
            {entry.details.map((detail, index) => <p key={`${detail}-${index}`}><InlineMarkdown text={detail} /></p>)}
            {entry.bullets.length > 0 && <ul>{entry.bullets.map((bullet, index) => <li key={`${bullet}-${index}`}><InlineMarkdown text={bullet} /></li>)}</ul>}
          </div>;
        })}
      </section>
    ))}
  </div>;
}

function recommendTemplate(role: string): ResumeTemplateId {
  const value = role.toLowerCase();
  if (/professor|postdoc|phd|academic|research scientist/.test(value)) return 'folio_academic';
  if (/investment|bank|private equity|venture capital|consult|finance/.test(value)) return 'sterling_finance';
  if (/design|brand|marketing|creative|product/.test(value)) return 'cascade_teal';
  if (/director|vice president|\bvp\b|chief|executive|head of/.test(value)) return 'modern_classic';
  return 'research_compact';
}

function orderPreviewSections(document: PreviewDocument, template: ResumeTemplateId): PreviewDocument {
  const orders: Partial<Record<ResumeTemplateId, string[]>> = {
    cascade_teal: ['summary', 'skills', 'experience', 'work experience', 'research & projects', 'projects', 'education', 'achievements & certifications', 'certifications', 'awards'],
    sterling_finance: ['summary', 'education', 'experience', 'work experience', 'research & projects', 'projects', 'skills', 'achievements & certifications', 'certifications', 'awards'],
    folio_academic: ['summary', 'education', 'research & projects', 'projects', 'publications', 'experience', 'work experience', 'achievements & certifications', 'awards', 'skills', 'certifications'],
  };
  const order = orders[template];
  if (!order) return document;
  return {
    ...document,
    sections: document.sections
      .map((section, index) => ({ section, index }))
      .sort((a, b) => {
        const aRank = order.indexOf(a.section.title.toLowerCase());
        const bRank = order.indexOf(b.section.title.toLowerCase());
        return (aRank < 0 ? 100 + a.index : aRank) - (bRank < 0 ? 100 + b.index : bRank);
      })
      .map(({ section }) => section),
  };
}

interface PreviewDocument {
  name: string;
  contact: string[];
  sections: Array<{ title: string; entries: Array<{ heading: string; details: string[]; bullets: string[] }> }>;
}

const PREVIEW_HEADINGS = new Map([
  ['summary', 'Summary'], ['profile', 'Profile'], ['education', 'Education'],
  ['experience', 'Experience'], ['work experience', 'Work Experience'], ['professional experience', 'Experience'],
  ['projects', 'Projects'], ['research & projects', 'Research & Projects'], ['research and projects', 'Research & Projects'],
  ['skills', 'Skills'], ['technical skills', 'Technical Skills'], ['certifications', 'Certifications'],
  ['achievements & certifications', 'Achievements & Certifications'], ['achievements and certifications', 'Achievements & Certifications'],
  ['awards', 'Awards'], ['publications', 'Publications'], ['volunteer experience', 'Volunteer Experience'],
]);

function parsePreviewDocument(markdown: string): PreviewDocument {
  const document: PreviewDocument = { name: 'Candidate', contact: [], sections: [] };
  let section: PreviewDocument['sections'][number] | undefined;
  let entry: PreviewDocument['sections'][number]['entries'][number] | undefined;
  for (const raw of markdown.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (/^#\s+/.test(line)) { document.name = line.replace(/^#\s+/, ''); continue; }
    const explicitSection = /^##\s+/.test(line) ? line.replace(/^##\s+/, '') : '';
    const implicitSection = PREVIEW_HEADINGS.get(line.replace(/[:|]+$/g, '').toLowerCase());
    if (explicitSection || implicitSection) {
      section = { title: explicitSection || implicitSection || line, entries: [] };
      document.sections.push(section);
      entry = undefined;
      continue;
    }
    if (!section) {
      document.contact.push(...cleanPreviewContact(line));
      continue;
    }
    const bullet = /^[-*•−–—]\s*/.test(line);
    const explicitEntry = /^###\s+/.test(line);
    if (explicitEntry || (!bullet && looksLikePreviewEntry(line))) {
      entry = { heading: normalizePreviewEntry(line.replace(/^###\s+/, '')), details: [], bullets: [] };
      section.entries.push(entry);
      continue;
    }
    if (!entry) {
      entry = { heading: '', details: [], bullets: [] };
      section.entries.push(entry);
    }
    if (bullet) entry.bullets.push(line.replace(/^[-*•−–—]\s*/, ''));
    else entry.details.push(line);
  }
  return document;
}

function cleanPreviewContact(value: string): string[] {
  const found: string[] = [];
  const add = (item: string) => {
    const clean = item.trim().replace(/^https?:\/\//i, '');
    if (clean && !found.some((existing) => existing.toLowerCase() === clean.toLowerCase())) found.push(clean);
  };
  const clean = value
    .replace(/\\(?:faPhone|faEnvelope|faLinkedin|faGlobe)\b/g, ' ')
    .replace(/[☎✉📧🌐🔗#·•ï]/g, ' ');
  const phone = clean.match(/\+?\d[\d ()-]{7,}\d/);
  if (phone) add(phone[0].replace(/\s+/g, ' '));
  const withoutEmails = clean.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, (email) => {
    add(email);
    return ' ';
  });
  for (const match of withoutEmails.matchAll(/(?:https?:\/\/)?(?:www\.)?[A-Za-z0-9][A-Za-z0-9.-]+\.(?:com|org|net|io|ai|dev|co|in)(?:\/[A-Za-z0-9_./-]*)?/gi)) add(match[0]);
  return found;
}

function looksLikePreviewEntry(value: string): boolean {
  return /(?:\b(?:19|20)\d{2}\b|\bpresent\b|\bremote\b|\s[|]\s)/i.test(value) && value.length < 500;
}

function normalizePreviewEntry(value: string): string {
  return value
    .replace(/([A-Za-z),])((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(?:19|20)\d{2})/gi, '$1 | $2')
    .replace(/([A-Za-z),])((?:19|20)\d{2})(?=\s*(?:[-–—]|$))/g, '$1 | $2')
    .replace(/\s*[|]\s*/g, ' | ');
}

function splitPreviewEntry(value: string): { primary: string; secondary: string; meta: string } {
  const parts = normalizePreviewEntry(value).split(/\s+[|]\s+/).map((part) => part.trim()).filter(Boolean);
  const content: string[] = [];
  const meta: string[] = [];
  for (const [index, part] of parts.entries()) {
    const isMeta = index > 0 && /(?:\b(?:19|20)\d{2}\b|\bpresent\b|\bremote\b|\b(?:India|USA|UK|Canada|Europe|Switzerland)\b)/i.test(part);
    (isMeta ? meta : content).push(part);
  }
  return { primary: content[0] || value, secondary: content.slice(1).join(' | '), meta: meta.join(' · ') };
}

function InlineMarkdown({ text }: { text: string }) {
  return <>{text.split(/(\*\*.+?\*\*)/g).filter(Boolean).map((part, index) =>
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={`${part}-${index}`}>{part.slice(2, -2)}</strong>
      : <span key={`${part}-${index}`}>{part}</span>,
  )}</>;
}
