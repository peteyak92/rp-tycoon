import { theme } from '../../styles/theme';

interface StatBarProps {
  label: string;
  value: number;
  max: number;
  color: string;
  suffix?: string;
  showValue?: boolean;
}

export function StatBar({ label, value, max, color, suffix = '', showValue = true }: StatBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div style={{ marginBottom: 6 }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        fontSize: 11, fontFamily: theme.font.mono,
        color: theme.text.secondary, marginBottom: 2,
      }}>
        <span>{label}</span>
        {showValue && <span style={{ color }}>{Math.round(value)}{suffix}</span>}
      </div>
      <div style={{
        height: 6, background: theme.bg.barTrack,
        borderRadius: 3, overflow: 'hidden',
      }}>
        <div style={{
          height: '100%', width: `${pct}%`, background: color,
          borderRadius: 3, transition: 'width 0.5s ease',
        }} />
      </div>
    </div>
  );
}
