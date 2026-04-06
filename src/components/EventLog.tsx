import { useRef, useEffect } from 'react';
import { theme } from '../styles/theme';
import { useGameStore } from '../hooks/useGameStore';

export function EventLog() {
  const log = useGameStore(s => s.log);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [log.length]);

  return (
    <div>
      <div style={{
        fontSize: 11, textTransform: 'uppercase', letterSpacing: 1,
        color: theme.text.muted, fontFamily: theme.font.mono, marginBottom: 12,
      }}>Event Log</div>

      <div style={{ maxHeight: 'calc(100vh - 200px)', overflow: 'auto' }}>
        {log.map((entry, i) => {
          const typeColor = entry.type === 'success' ? theme.accent.green
            : entry.type === 'danger' ? theme.accent.red
            : entry.type === 'warning' ? theme.accent.amber
            : theme.text.secondary;

          const qNum = ((entry.q) % 4) + 1;
          const year = 2026 + Math.floor(entry.q / 4);

          return (
            <div key={i} style={{
              padding: '6px 0',
              borderBottom: `1px solid ${theme.bg.barTrack}`,
              fontSize: 12,
              display: 'flex', gap: 10,
            }}>
              <span style={{
                color: theme.text.muted, fontFamily: theme.font.mono,
                fontSize: 10, minWidth: 50, flexShrink: 0,
                paddingTop: 2,
              }}>
                Q{qNum} '{String(year).slice(2)}
              </span>
              <span style={{ color: typeColor }}>{entry.text}</span>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
    </div>
  );
}
