import { theme } from '../styles/theme';
import { useGameStore } from '../hooks/useGameStore';
import { ActionButton } from './ui/ActionButton';

export function EventModal() {
  const event = useGameStore(s => s.pendingEvent);
  const resolveEvent = useGameStore(s => s.resolveEvent);
  const dismissEvent = useGameStore(s => s.dismissEvent);

  if (!event) return null;

  const typeColor = event.type === 'opportunity' ? theme.accent.green
    : event.type === 'threat' ? theme.accent.red
    : theme.accent.amber;

  const typeLabel = event.type === 'opportunity' ? 'OPPORTUNITY'
    : event.type === 'threat' ? 'THREAT'
    : 'DECISION';

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: theme.bg.overlay,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: 20,
    }}
      onClick={dismissEvent}
    >
      <div
        style={{
          background: theme.bg.card,
          border: `1px solid ${typeColor}`,
          borderRadius: 12, padding: 24,
          maxWidth: 500, width: '100%',
          boxShadow: `0 0 40px ${typeColor}33`,
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{
          fontSize: 10, fontFamily: theme.font.mono,
          textTransform: 'uppercase', letterSpacing: 1.5,
          color: typeColor, marginBottom: 8, fontWeight: 600,
        }}>
          {typeLabel}
        </div>

        <div style={{
          fontSize: 16, fontWeight: 600,
          color: theme.text.primary,
          lineHeight: 1.4, marginBottom: 20,
        }}>
          {event.text}
        </div>

        {event.choices ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {event.choices.map((choice, i) => (
              <button
                key={i}
                onClick={() => resolveEvent(i)}
                style={{
                  background: theme.bg.cardHover,
                  border: `1px solid ${theme.border.default}`,
                  borderRadius: 8, padding: '12px 14px',
                  cursor: 'pointer', textAlign: 'left',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = typeColor;
                  e.currentTarget.style.background = theme.bg.main;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = theme.border.default;
                  e.currentTarget.style.background = theme.bg.cardHover;
                }}
              >
                <div style={{
                  fontWeight: 600, fontSize: 13,
                  color: theme.text.primary,
                  fontFamily: theme.font.sans,
                  marginBottom: 4,
                }}>
                  {choice.label}
                </div>
                <div style={{
                  fontSize: 11, color: theme.text.secondary,
                  marginBottom: 4,
                }}>
                  {choice.description}
                </div>
                <div style={{
                  fontSize: 10, color: typeColor,
                  fontFamily: theme.font.mono,
                }}>
                  {choice.effectDescription}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <ActionButton onClick={dismissEvent} variant="primary">
            Acknowledge
          </ActionButton>
        )}
      </div>
    </div>
  );
}
