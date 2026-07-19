import { Crosshair } from 'lucide-react';

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? 'brand--compact' : ''}`} aria-label="Hotseat home">
      <span className="brand__mark"><Crosshair size={compact ? 16 : 19} strokeWidth={1.8} /></span>
      <span className="brand__word">HOTSEAT</span>
      {!compact && <span className="brand__edition">INTERVIEW INTELLIGENCE</span>}
    </div>
  );
}
