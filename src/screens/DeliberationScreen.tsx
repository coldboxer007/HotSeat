import { motion } from 'framer-motion';
import { AlertTriangle, Check, LoaderCircle, RotateCcw } from 'lucide-react';
import { Brand } from '../components/Brand';
import type { InterviewEvent } from '../types';
import { ParticleField } from '../components/ParticleField';

interface DeliberationProps {
  events: InterviewEvent[];
  error: string;
  onRetry: () => void;
}

export function DeliberationScreen({ events, error, onRetry }: DeliberationProps) {
  const evidence = [
    `${events.filter((event) => event.type === 'log_answer').length} answers scored`,
    `${events.filter((event) => event.type === 'log_followup').length} follow-ups traced`,
    `${events.filter((event) => event.type === 'flag_moment').length} decision moments flagged`,
    `Delivery metrics computed from timestamps`,
  ];

  return (
    <main className="deliberation-screen">
      <ParticleField intensity={.18} subtle />
      <div className="deliberation-grid" />
      <Brand compact />
      <div className="deliberation-core">
        {error ? (
          <motion.div className="deliberation-error" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <span><AlertTriangle size={20} /></span>
            <h1>The panel lost the thread.</h1>
            <p>{error}</p>
            <button type="button" className="primary-button" onClick={onRetry}><RotateCcw size={16} /> Reconvene panel</button>
          </motion.div>
        ) : (
          <>
            <div className="deliberation-orbit"><i /><i /><i /><LoaderCircle size={28} /></div>
            <span className="kicker">THE INTERVIEW HAS ENDED</span>
            <h1>The panel is deliberating.</h1>
            <p>Evidence first. No charisma bonus, no résumé halo.</p>
            <div className="deliberation-evidence">
              {evidence.map((item, index) => (
                <motion.div key={item} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .5 + index * .65 }}>
                  <span><Check size={12} /></span>{item}
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
      <span className="deliberation-footer">DO NOT CLOSE THIS WINDOW · EVIDENCE IS HELD IN THIS SESSION</span>
    </main>
  );
}
