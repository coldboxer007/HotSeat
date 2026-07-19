import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Crosshair,
  FilePenLine,
  Gauge,
  Globe2,
  ShieldAlert,
  Sparkles,
  Target,
} from 'lucide-react';
import type { PrepResponse } from '../types';
import { Brand } from '../components/Brand';
import { ScoreRing } from '../components/ScoreRing';
import { ParticleField } from '../components/ParticleField';

type BriefTab = 'match' | 'pressure' | 'sources';

interface BriefingProps {
  prep: PrepResponse;
  onBack: () => void;
  onEnterRoom: () => void;
  onResumeStudio: () => void;
}

const tabMotion = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: .25 },
};

export function BriefingScreen({ prep, onBack, onEnterRoom, onResumeStudio }: BriefingProps) {
  const [tab, setTab] = useState<BriefTab>('match');
  const { brief, match, meta } = prep;
  const initials = brief.interviewer.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2);
  const criticalRisks = match.risks.filter((risk) => risk.severity === 'high').length;
  const evidenceReadiness = Math.max(0, Math.min(100, match.score - criticalRisks * 7 - match.risks.filter((risk) => risk.severity === 'medium').length * 3 + Math.min(10, match.matchedSkills.length * 2)));

  return (
    <main className="workspace-screen briefing-screen">
      <ParticleField intensity={.24} subtle />
      <header className="workspace-nav">
        <button type="button" className="back-button" onClick={onBack}><ArrowLeft size={15} /> New case</button>
        <Brand compact />
        <div className="workspace-nav__status">
          <span className={`source-status ${meta.researched ? '' : 'source-status--muted'}`}><Globe2 size={13} /> {meta.researched ? 'Live research grounded' : 'Role-grounded fallback'}</span>
          <span className="case-number">CASE / 001</span>
        </div>
      </header>

      <section className="brief-hero section-wrap">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <span className="kicker"><Sparkles size={14} /> YOUR INTERVIEW BRIEFING</span>
          <h1>The room has been set.</h1>
          <p>You’re interviewing for <strong>{brief.role}</strong>{brief.company ? <> at <strong>{brief.company}</strong></> : null}. Here is what the evidence says before a single question is asked.</p>
        </motion.div>
        <div className="brief-actions">
          <button className="secondary-button" type="button" onClick={onResumeStudio}><FilePenLine size={16} /> Tailor résumé</button>
          <button className="primary-button" type="button" onClick={onEnterRoom}>Enter the room <ArrowRight size={17} /></button>
        </div>
      </section>

      <section className="brief-dashboard section-wrap">
        <motion.aside className="persona-card glass-card" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .12 }}>
          <div className="persona-card__eyebrow"><span>YOUR INTERVIEWER</span><i className={`temperament temperament--${brief.interviewer.temperament}`}>{brief.interviewer.temperament}</i></div>
          <div className="persona-avatar">
            <div className="persona-avatar__scan" />
            <strong>{initials || 'HS'}</strong>
            <span className="persona-avatar__live"><i /> LIVE PERSONA</span>
          </div>
          <h2>{brief.interviewer.name}</h2>
          <p className="persona-title">{brief.interviewer.title}</p>
          <div className="persona-focus">
            <span><Crosshair size={14} /> WHAT THEY CARE ABOUT</span>
            <p>{brief.interviewer.focus}</p>
          </div>
          <div className="persona-card__footer">
            <Gauge size={15} /> Pressure profile: <strong>{brief.interviewer.temperament}</strong>
          </div>
        </motion.aside>

        <motion.div className="brief-main" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .18 }}>
          <div className="brief-scores">
            <div className="score-summary glass-card">
              <ScoreRing score={match.score} label="MATCH" />
              <div>
                <span className="mono-label">CURRENT POSITION</span>
                <h3>{match.roleFit}</h3>
                <p>{match.summary}</p>
              </div>
            </div>
            <div className="score-mini glass-card">
              <ScoreRing score={match.atsReadiness} label="ATS" size="small" />
              <div><span>Document signal</span><strong>{match.atsReadiness >= 75 ? 'Readable' : 'Needs work'}</strong></div>
            </div>
            <div className="score-mini glass-card">
              <ScoreRing score={evidenceReadiness} label="PROOF" size="small" />
              <div><span>Evidence readiness</span><strong>{criticalRisks ? `${criticalRisks} critical ${criticalRisks === 1 ? 'gap' : 'gaps'}` : 'Case is defensible'}</strong></div>
            </div>
          </div>

          <div className="brief-tabs" role="tablist" aria-label="Briefing detail">
            <button type="button" className={tab === 'match' ? 'active' : ''} onClick={() => setTab('match')}>Match signal</button>
            <button type="button" className={tab === 'pressure' ? 'active' : ''} onClick={() => setTab('pressure')}>Pressure plan <span>{brief.questionBank.length}</span></button>
            <button type="button" className={tab === 'sources' ? 'active' : ''} onClick={() => setTab('sources')}>Research <span>{brief.grounding.sources.length}</span></button>
          </div>

          <div className="brief-tab-panel glass-card">
            <AnimatePresence mode="wait">
              {tab === 'match' && (
                <motion.div key="match" {...tabMotion} className="match-panel">
                  <div className="match-column">
                    <div className="panel-heading"><CheckCircle2 size={16} /><div><span>Evidence that travels</span><small>Claims the panel can defend</small></div></div>
                    <div className="signal-list signal-list--positive">
                      {match.strengths.slice(0, 4).map((strength) => (
                        <div key={strength.title}><i /><span><strong>{strength.title}</strong><small>{strength.evidence}</small></span></div>
                      ))}
                    </div>
                  </div>
                  <div className="match-column">
                    <div className="panel-heading"><ShieldAlert size={16} /><div><span>Gaps the room will find</span><small>Fix the signal or prepare the answer</small></div></div>
                    <div className="signal-list signal-list--risk">
                      {match.risks.slice(0, 4).map((risk) => (
                        <div key={risk.title}><i className={`severity-dot severity-dot--${risk.severity}`} /><span><strong>{risk.title}</strong><small>{risk.fix}</small></span></div>
                      ))}
                    </div>
                  </div>
                  <div className="keyword-strip">
                    <span className="mono-label">KEYWORD COVERAGE</span>
                    <div>{match.keywordCoverage.slice(0, 12).map((item) => <span className={`keyword keyword--${item.status}`} title={item.note} key={item.keyword}>{item.keyword}</span>)}</div>
                  </div>
                </motion.div>
              )}

              {tab === 'pressure' && (
                <motion.div key="pressure" {...tabMotion} className="pressure-panel">
                  <div className="pressure-intro">
                    <div><Target size={18} /><span><strong>{brief.weakSpots.length} pressure points · 03:30 room</strong><small>Each gap is mapped to an exact adversarial probe.</small></span></div>
                    <p>{brief.grounding.bar}</p>
                  </div>
                  <div className="weak-spot-grid">
                    {brief.weakSpots.slice(0, 4).map((spot, index) => (
                      <div key={`${spot.spot}-${index}`}>
                        <span className={`severity-label severity-label--${spot.severity}`}>{spot.severity}</span>
                        <strong>{spot.spot}</strong>
                        <p>{spot.probe}</p>
                      </div>
                    ))}
                  </div>
                  <div className="question-list">
                    {brief.questionBank.map((question, index) => (
                      <div className="question-item" key={question.id}>
                        <span className="question-number">{String(index + 1).padStart(2, '0')}</span>
                        <div><strong>{question.question}</strong><small><i>{question.kind}</i>{question.competency.replace('_', ' ')}{question.targets ? ` · ${question.targets}` : ''}</small></div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {tab === 'sources' && (
                <motion.div key="sources" {...tabMotion} className="sources-panel">
                  <div className="intel-grid">
                    <div className="research-summary">
                      <Globe2 size={18} />
                      <div><span className="mono-label">COMPANY + ROLE INTEL</span><p>{brief.grounding.summary}</p></div>
                    </div>
                    <div className="research-summary research-summary--bar">
                      <Target size={18} />
                      <div><span className="mono-label">LIKELY HIRING BAR</span><p>{brief.grounding.bar}</p></div>
                    </div>
                  </div>
                  <div className="source-list">
                    {brief.grounding.sources.length ? brief.grounding.sources.map((source, index) => (
                      <a href={source.url} target="_blank" rel="noreferrer" key={`${source.url}-${index}`}>
                        <span>{String(index + 1).padStart(2, '0')}</span>
                        <div><strong>{source.title}</strong>{source.insight && <small>{source.insight}</small>}<em>{new URL(source.url).hostname.replace(/^www\./, '')}</em></div>
                        <ArrowUpRight size={16} />
                      </a>
                    )) : <div className="source-empty">Live sources were unavailable, so this briefing used the résumé and role evidence only.</div>}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </section>

      {meta.warning && <div className="brief-warning section-wrap"><ShieldAlert size={14} /><span>{meta.warning}</span></div>}
    </main>
  );
}
