import { motion } from 'framer-motion';

export function ScoreRing({ score, label, size = 'large' }: { score: number; label: string; size?: 'small' | 'large' }) {
  const radius = size === 'large' ? 72 : 43;
  const stroke = size === 'large' ? 7 : 5;
  const box = radius * 2 + stroke * 2;
  const circumference = 2 * Math.PI * radius;
  const normalized = Math.max(0, Math.min(100, score));
  return (
    <div className={`score-ring score-ring--${size}`} style={{ width: box, height: box }}>
      <svg width={box} height={box} viewBox={`0 0 ${box} ${box}`}>
        <defs>
          <linearGradient id={`score-${size}-${Math.round(score)}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#b9ffe4" />
            <stop offset=".5" stopColor="#39ebac" />
            <stop offset="1" stopColor="#0a8f66" />
          </linearGradient>
        </defs>
        <circle cx={box / 2} cy={box / 2} r={radius} fill="none" stroke="rgba(255,255,255,.07)" strokeWidth={stroke} />
        <motion.circle
          cx={box / 2}
          cy={box / 2}
          r={radius}
          fill="none"
          stroke={`url(#score-${size}-${Math.round(score)})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - normalized / 100) }}
          transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
          transform={`rotate(-90 ${box / 2} ${box / 2})`}
        />
      </svg>
      <div className="score-ring__content">
        <strong>{Math.round(score)}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}
