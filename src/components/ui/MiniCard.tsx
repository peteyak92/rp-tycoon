import { theme } from '../../styles/theme';

interface MiniCardProps {
  title: string;
  value: string | number;
  sub?: string;
  accent?: string;
}

export function MiniCard({ title, value, sub, accent }: MiniCardProps) {
  return (
    <div style={{
      background: theme.bg.card,
      border: `1px solid ${theme.border.default}`,
      borderRadius: 8, padding: '10px 12px',
      flex: 1, minWidth: 100,
    }}>
      <div style={{
        fontSize: 10, textTransform: 'uppercase',
        letterSpacing: 1.2, color: theme.text.muted,
        fontFamily: theme.font.mono,
      }}>{title}</div>
      <div style={{
        fontSize: 22, fontWeight: 700,
        color: accent || theme.text.primary,
        fontFamily: theme.font.sans, marginTop: 2,
      }}>{value}</div>
      {sub && <div style={{
        fontSize: 10, color: theme.text.muted, marginTop: 1,
      }}>{sub}</div>}
    </div>
  );
}
