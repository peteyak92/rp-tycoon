import { theme } from '../styles/theme';
import { useGameStore } from '../hooks/useGameStore';
import { calcEnterpriseValue } from '../game/engine';
import { ActionButton } from './ui/ActionButton';

export function Scorecard() {
  const state = useGameStore();
  const newGame = useGameStore(s => s.newGame);

  if (!state.gameOver) return null;

  const ev = calcEnterpriseValue(state);
  const isWin = state.gameOverReason === 'completed';

  const ratingColors: Record<string, string> = {
    S: '#FFD700',
    A: theme.accent.green,
    B: theme.accent.blue,
    C: theme.accent.amber,
    D: theme.accent.red,
    F: '#FF0000',
  };

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: theme.bg.overlay,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: 20,
    }}>
      <div style={{
        background: theme.bg.card,
        border: `2px solid ${ratingColors[ev.rating] || theme.border.default}`,
        borderRadius: 16, padding: 32,
        maxWidth: 520, width: '100%',
        textAlign: 'center',
        boxShadow: `0 0 60px ${ratingColors[ev.rating]}33`,
      }}>
        <div style={{
          fontSize: 12, fontFamily: theme.font.mono,
          textTransform: 'uppercase', letterSpacing: 2,
          color: theme.text.muted, marginBottom: 8,
        }}>
          {isWin ? '10 Years Complete' : 'Game Over'}
        </div>

        {!isWin && (
          <div style={{
            fontSize: 14, color: theme.accent.red,
            marginBottom: 16,
          }}>
            {state.gameOverReason === 'bankruptcy' && 'Bankruptcy — Cash dropped below -$200M'}
            {state.gameOverReason === 'board_removal' && 'Board Removal — EBITDA margin too low for too long'}
            {state.gameOverReason === 'hospital_attrition' && 'Catastrophic Attrition — Too few hospital contracts'}
          </div>
        )}

        {/* Rating */}
        <div style={{
          fontSize: 80, fontWeight: 900,
          color: ratingColors[ev.rating],
          fontFamily: theme.font.sans,
          lineHeight: 1, marginBottom: 4,
          textShadow: `0 0 40px ${ratingColors[ev.rating]}66`,
        }}>
          {ev.rating}
        </div>
        <div style={{
          fontSize: 14, color: theme.text.secondary,
          marginBottom: 24,
        }}>
          {ev.ratingDescription}
        </div>

        {/* Enterprise Value */}
        <div style={{
          background: theme.bg.main, borderRadius: 10,
          padding: 16, marginBottom: 20,
        }}>
          <div style={{
            fontSize: 10, fontFamily: theme.font.mono,
            textTransform: 'uppercase', letterSpacing: 1.5,
            color: theme.text.muted, marginBottom: 4,
          }}>Enterprise Value</div>
          <div style={{
            fontSize: 36, fontWeight: 700,
            color: theme.accent.green,
            fontFamily: theme.font.sans,
          }}>
            ${ev.value.toFixed(1)}B
          </div>
          <div style={{
            fontSize: 11, color: theme.text.muted,
            fontFamily: theme.font.mono, marginTop: 4,
          }}>
            {ev.multiple.toFixed(1)}x EBITDA multiple
          </div>
        </div>

        {/* Multipliers */}
        {ev.multipliers.length > 0 && (
          <div style={{ marginBottom: 20, textAlign: 'left' }}>
            <div style={{
              fontSize: 10, fontFamily: theme.font.mono,
              textTransform: 'uppercase', letterSpacing: 1,
              color: theme.text.muted, marginBottom: 8,
            }}>Strategic Multipliers</div>
            {ev.multipliers.map((m, i) => (
              <div key={i} style={{
                display: 'flex', justifyContent: 'space-between',
                padding: '4px 0', fontSize: 12,
                borderBottom: `1px solid ${theme.bg.barTrack}`,
              }}>
                <span style={{ color: theme.text.secondary }}>{m.label}</span>
                <span style={{ color: theme.accent.green, fontFamily: theme.font.mono }}>
                  x{m.value.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Stats summary */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
          gap: 8, marginBottom: 24, textAlign: 'center',
        }}>
          {[
            { label: 'Hospitals', value: state.hospitals.filter(h => h.currentProvider === 'player').length },
            { label: 'Radiologists', value: state.radiologists.toLocaleString() },
            { label: 'R&D Done', value: state.completedRD.length },
            { label: 'AI Level', value: Math.round(state.aiCapability) },
            { label: 'Morale', value: Math.round(state.radiologistMorale) },
            { label: 'Quarters', value: state.quarter },
          ].map((s, i) => (
            <div key={i} style={{
              background: theme.bg.main, borderRadius: 6, padding: 8,
            }}>
              <div style={{
                fontSize: 9, fontFamily: theme.font.mono,
                color: theme.text.muted, textTransform: 'uppercase',
              }}>{s.label}</div>
              <div style={{
                fontSize: 16, fontWeight: 600,
                color: theme.text.primary,
              }}>{s.value}</div>
            </div>
          ))}
        </div>

        <ActionButton onClick={newGame} variant="primary">
          New Game
        </ActionButton>
      </div>
    </div>
  );
}
