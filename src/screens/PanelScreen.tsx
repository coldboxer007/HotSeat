import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  CameraOff,
  Download,
  FilePenLine,
  Quote,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { PrepResponse, Verdict } from '../types';
import { Brand } from '../components/Brand';
import { ScoreRing } from '../components/ScoreRing';
import { downloadText, safeFilename } from '../lib/utils';
import { ParticleField } from '../components/ParticleField';

interface PanelProps {
  prep: PrepResponse;
  verdict: Verdict;
  onRetry: () => void;
  onNewCase: () => void;
  onResumeStudio: () => void;
}

const VERDICT_LABELS: Record<Verdict['verdict'], string> = {
  strong_hire: 'STRONG HIRE',
  hire: 'HIRE',
  lean_hire: 'LEAN HIRE',
  no_hire: 'NO HIRE',
};

export function PanelScreen({ prep, verdict, onRetry, onNewCase, onResumeStudio }: PanelProps) {
  const radarData = verdict.competencies
    .filter((item) => item.name !== 'presence' || verdict.presence.available)
    .map((item) => ({ subject: item.name.replace('_', ' ').toUpperCase(), score: item.score, fullMark: 100 }));
  const voiceMetrics = verdict.delivery.mode === 'voice';
  const delivery = [
    ['PACE', voiceMetrics ? `${verdict.delivery.wpm}` : '—', voiceMetrics ? 'WPM' : 'TEXT'],
    ['FILLERS', verdict.delivery.fillerPer100.toFixed(1), '/ 100'],
    ['TALK SHARE', voiceMetrics ? `${Math.round(verdict.delivery.talkRatio * 100)}` : '—', voiceMetrics ? '%' : 'TEXT'],
    ['THINK TIME', voiceMetrics ? `${(verdict.delivery.avgResponseLatencyMs / 1000).toFixed(1)}` : '—', voiceMetrics ? 'SEC' : 'TEXT'],
    [voiceMetrics ? 'LONGEST RUN' : 'ANSWER LENGTH', voiceMetrics ? `${verdict.delivery.longestMonologueSec.toFixed(0)}` : `${verdict.delivery.avgAnswerWords}`, voiceMetrics ? 'SEC' : 'WORDS'],
    ['FOLLOW-UP RATE', `${Math.round(verdict.delivery.followUpRate * 100)}`, '%'],
  ];

  return (
    <main className={`panel-screen panel-screen--${verdict.verdict}`}>
      <ParticleField intensity={.16} subtle />
      <header className="workspace-nav panel-nav">
        <Brand compact />
        <span className="panel-nav__case">{prep.brief.role} · {prep.brief.company || 'Target role'}</span>
        <button type="button" className="text-button" onClick={() => downloadText(JSON.stringify({ prep, verdict }, null, 2), `${safeFilename(prep.brief.role)}-hotseat-report.json`, 'application/json')}><Download size={14} /> Export report</button>
      </header>

      <section className="verdict-hero section-wrap">
        <motion.div className="verdict-score" initial={{ opacity: 0, scale: .92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .7 }}>
          <span className="mono-label">PANEL ESTIMATE</span>
          <ScoreRing score={verdict.offerProbability} label="OFFER" />
          <small>Evidence-based · not outcome-calibrated</small>
        </motion.div>
        <div className="verdict-copy">
          <motion.div className={`verdict-stamp verdict-stamp--${verdict.verdict}`} initial={{ opacity: 0, rotate: -8, scale: 1.5 }} animate={{ opacity: 1, rotate: -3, scale: 1 }} transition={{ delay: .48, type: 'spring', stiffness: 180, damping: 17 }}>
            {VERDICT_LABELS[verdict.verdict]}
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .7 }}>{verdict.headline}</motion.h1>
          <motion.div className="lost-it" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
            <span>WHERE YOU LOST IT</span>
            <p>{verdict.whereYouLostIt.moment}</p>
            <small>{verdict.whereYouLostIt.cost}</small>
          </motion.div>
        </div>
      </section>

      <section className="panel-dashboard section-wrap">
        <div className="radar-card glass-card">
          <div className="card-heading"><div><span className="mono-label">COMPETENCY SIGNAL</span><h2>What the room believed</h2></div><BarChart3 size={18} /></div>
          <div className="radar-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} margin={{ top: 22, right: 36, bottom: 22, left: 36 }}>
                <PolarGrid stroke="rgba(255,255,255,.12)" radialLines={false} />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#8e9995', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                <Radar dataKey="score" stroke="#39ebac" fill="#39ebac" fillOpacity={.19} strokeWidth={2} isAnimationActive animationDuration={1200} />
                <Tooltip contentStyle={{ background: '#101512', border: '1px solid rgba(57,235,172,.25)', borderRadius: 10, color: '#fff' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="competency-notes">
            {verdict.competencies.filter((item) => item.name !== 'presence' || verdict.presence.available).map((item) => (
              <div key={item.name}><span>{item.name.replace('_', ' ')}</span><strong>{Math.round(item.score)}</strong><p>{item.evidence}</p></div>
            ))}
          </div>
        </div>

        <div className="delivery-card glass-card">
          <div className="card-heading"><div><span className="mono-label">DELIVERY TELEMETRY</span><h2>Numbers, not vibes</h2></div><Sparkles size={18} /></div>
          <div className="metric-grid">
            {delivery.map(([label, value, unit]) => (
              <div key={label}><span>{label}</span><strong>{value}<small>{unit}</small></strong></div>
            ))}
          </div>
          <div className="filler-line"><span>Top fillers</span><div>{verdict.delivery.topFillers.length ? verdict.delivery.topFillers.map((item) => <i key={item.word}>{item.word} × {item.count}</i>) : <i>None detected</i>}</div></div>
          {!voiceMetrics && <p className="delivery-note">Typed interview: audio-only pace, talk share, and latency are intentionally unavailable.</p>}
        </div>
      </section>

      <section className="presence-section section-wrap glass-card">
        <div className="card-heading"><div><span className="mono-label">PRESENCE UNDER PRESSURE</span><h2>{verdict.presence.available ? verdict.presence.underPressure : 'Camera signal unavailable'}</h2></div>{verdict.presence.available ? <strong className="presence-score">{Math.round(verdict.presence.overall)}</strong> : <CameraOff size={20} />}</div>
        {verdict.presence.available ? (
          <div className="presence-grid">
            <div className="presence-bars">
              {verdict.presence.dimensions.map((item) => (
                <div key={item.name}><span>{item.name.replace('_', ' ')}</span><div><motion.i initial={{ width: 0 }} whileInView={{ width: `${item.score}%` }} viewport={{ once: true }} /></div><strong>{item.score}</strong><small>{item.read}</small></div>
              ))}
            </div>
            <div className="presence-timeline">
              <span className="mono-label">OBSERVED MOMENTS</span>
              {verdict.presence.timeline.length ? verdict.presence.timeline.slice(0, 5).map((item, index) => (
                <div key={`${item.t}-${index}`}><time>{Math.round(item.t / 1000)}s</time><i style={{ '--pressure': `${item.pressure}%` } as React.CSSProperties} /><p>{item.note}</p></div>
              )) : <p className="muted-copy">Frames were available, but no defensible timeline signal was produced.</p>}
            </div>
            <div className="presence-fixes"><span className="mono-label">NEXT PHYSICAL ADJUSTMENTS</span>{verdict.presence.topFixes.map((fix, index) => <p key={fix}><strong>0{index + 1}</strong>{fix}</p>)}</div>
          </div>
        ) : <p className="presence-unavailable">No webcam frames were submitted. Presence was excluded from the score instead of being invented.</p>}
      </section>

      <section className="autopsy-section section-wrap">
        <div className="section-heading"><span className="kicker"><Quote size={14} /> ANSWER AUTOPSY</span><h2>The answers that changed the decision.</h2></div>
        <div className="autopsy-grid">
          {verdict.answerAutopsy.length ? verdict.answerAutopsy.map((item, index) => (
            <motion.article className="autopsy-card glass-card" key={`${item.question}-${index}`} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * .08 }}>
              <div className="autopsy-card__top"><span>{String(index + 1).padStart(2, '0')}</span><i>{item.competency.replace('_', ' ')}</i></div>
              <h3>{item.question}</h3>
              <div className="answer-before"><span>WHAT LANDED</span><p>{item.yourAnswer}</p></div>
              <div className="autopsy-diagnosis"><span>THE LEAK</span><p>{item.whatWentWrong}</p></div>
              <div className="answer-after"><span>BETTER, IN YOUR VOICE</span><p>{item.rewritten}</p></div>
            </motion.article>
          )) : <div className="source-empty">The interview ended before enough substantive answers were captured for an autopsy.</div>}
        </div>
      </section>

      <section className="panel-notes section-wrap">
        <div className="section-heading"><span className="kicker"><Target size={14} /> PANEL ROOM</span><h2>What they said after you left.</h2></div>
        <div className="panel-notes__grid">
          {verdict.panelNotes.map((note, index) => <div key={`${note.voice}-${index}`}><span>{note.voice}</span><p>“{note.note}”</p></div>)}
        </div>
        <div className="next-rep"><span>NEXT REP</span><p>{verdict.nextRep}</p></div>
      </section>

      <section className="panel-cta section-wrap">
        <div><span className="mono-label">CLOSE THE EVIDENCE GAP</span><h2>Turn the verdict into a better application.</h2><p>Rebuild the résumé around what this role rewards—without inventing a single fact.</p></div>
        <button type="button" className="primary-button" onClick={onResumeStudio}><FilePenLine size={16} /> Open résumé studio <ArrowRight size={16} /></button>
      </section>

      <footer className="panel-footer section-wrap">
        <button type="button" className="secondary-button" onClick={onRetry}><RotateCcw size={15} /> Run the room again</button>
        <button type="button" className="text-button" onClick={onNewCase}>Start a new role <ArrowRight size={14} /></button>
      </footer>
    </main>
  );
}
