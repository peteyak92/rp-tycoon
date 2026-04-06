import { theme } from '../styles/theme';
import { useGameStore } from '../hooks/useGameStore';
import { MiniCard } from './ui/MiniCard';
import { StatBar } from './ui/StatBar';
import { ActionButton } from './ui/ActionButton';

export function Dashboard() {
  const state = useGameStore();
  const fin = state.financials;
  const playerHospitals = state.hospitals.filter(h => h.currentProvider === 'player');
  const canAct = state.quarterActions < state.maxActionsPerQ && !state.gameOver;

  const unassignedRads = state.radiologists - state.hospitals
    .filter(h => h.currentProvider === 'player')
    .reduce((s, h) => s + h.assignedRads, 0);

  return (
    <div>
      {/* KPI Row */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
        <MiniCard title="Revenue" value={`$${fin.revenue}M`} sub={`${fin.readsM}M reads/Q`} accent={theme.accent.green} />
        <MiniCard title="EBITDA" value={`$${fin.ebitda}M`} sub={`${fin.margin}% margin`} accent={fin.ebitda > 0 ? theme.accent.green : theme.accent.red} />
        <MiniCard title="Cash" value={`$${Math.round(state.cash)}M`} accent={state.cash > 50 ? theme.accent.blue : theme.accent.red} />
        <MiniCard title="Debt" value={`$${Math.round(state.debt)}M`} accent={theme.accent.amber} />
        <MiniCard title="Hospitals" value={playerHospitals.length} sub={`of ${state.hospitals.length}`} accent={theme.accent.purple} />
      </div>

      {/* Capability Bars */}
      <div style={{
        background: theme.bg.card, border: `1px solid ${theme.border.default}`,
        borderRadius: 8, padding: 14, marginBottom: 16,
      }}>
        <div style={{
          fontSize: 11, textTransform: 'uppercase', letterSpacing: 1,
          color: theme.text.muted, fontFamily: theme.font.mono, marginBottom: 10,
        }}>Capabilities</div>
        <StatBar label="AI Capability" value={state.aiCapability} max={100} color={theme.accent.blue} />
        <StatBar label="Viewer Quality" value={state.viewerQuality} max={100} color={theme.accent.purple} />
        <StatBar label="Radiologist Morale" value={state.radiologistMorale} max={100} color={theme.accent.green} />
        <StatBar label="Brand Reputation" value={state.brandReputation} max={100} color={theme.accent.amber} />
      </div>

      {/* Workforce */}
      <div style={{
        background: theme.bg.card, border: `1px solid ${theme.border.default}`,
        borderRadius: 8, padding: 14, marginBottom: 16,
      }}>
        <div style={{
          fontSize: 11, textTransform: 'uppercase', letterSpacing: 1,
          color: theme.text.muted, fontFamily: theme.font.mono, marginBottom: 10,
        }}>Workforce</div>
        <div style={{ display: 'flex', gap: 20, fontSize: 13, color: theme.text.secondary }}>
          <div>
            <span style={{ color: theme.text.muted, fontFamily: theme.font.mono, fontSize: 10 }}>TOTAL RADS </span>
            <span style={{ fontWeight: 600, color: theme.text.primary }}>{state.radiologists.toLocaleString()}</span>
          </div>
          <div>
            <span style={{ color: theme.text.muted, fontFamily: theme.font.mono, fontSize: 10 }}>UNASSIGNED </span>
            <span style={{ fontWeight: 600, color: unassignedRads > 0 ? theme.accent.amber : theme.accent.green }}>{unassignedRads}</span>
          </div>
          {state.irRevenue > 0 && (
            <div>
              <span style={{ color: theme.text.muted, fontFamily: theme.font.mono, fontSize: 10 }}>IR REV </span>
              <span style={{ fontWeight: 600, color: theme.accent.green }}>${state.irRevenue}M/yr</span>
            </div>
          )}
          {state.intlRevenue > 0 && (
            <div>
              <span style={{ color: theme.text.muted, fontFamily: theme.font.mono, fontSize: 10 }}>INTL REV </span>
              <span style={{ fontWeight: 600, color: theme.accent.green }}>${state.intlRevenue}M/yr</span>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{
        background: theme.bg.card, border: `1px solid ${theme.border.default}`,
        borderRadius: 8, padding: 14, marginBottom: 16,
      }}>
        <div style={{
          fontSize: 11, textTransform: 'uppercase', letterSpacing: 1,
          color: theme.text.muted, fontFamily: theme.font.mono, marginBottom: 10,
        }}>Quick Actions</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <ActionButton onClick={state.investMorale} disabled={!canAct || state.cash < 15}>
            Invest in Retention ($15M)
          </ActionButton>
          <ActionButton onClick={state.hireRads} disabled={!canAct || state.cash < 20}>
            Recruit Radiologists ($20M)
          </ActionButton>
          <ActionButton onClick={state.payDebt} disabled={!canAct || state.cash < 25}>
            Pay Down Debt ($100M)
          </ActionButton>
        </div>
      </div>

      {/* Active R&D */}
      {state.activeRD.length > 0 && (
        <div style={{
          background: theme.bg.card, border: `1px solid ${theme.border.default}`,
          borderRadius: 8, padding: 14,
        }}>
          <div style={{
            fontSize: 11, textTransform: 'uppercase', letterSpacing: 1,
            color: theme.text.muted, fontFamily: theme.font.mono, marginBottom: 10,
          }}>Active R&D Pipeline</div>
          {state.activeRD.map(r => {
            const pct = Math.round(((r.timeToComplete - r.quartersLeft) / r.timeToComplete) * 100);
            return (
              <div key={r.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '8px 0', borderBottom: `1px solid ${theme.border.default}`,
              }}>
                <div style={{ flex: 1 }}>
                  <span style={{ fontWeight: 500 }}>{r.name}</span>
                  <span style={{ color: theme.text.muted, fontSize: 11, marginLeft: 8 }}>${r.costPerQ}M/Q</span>
                  <div style={{
                    height: 3, background: theme.bg.barTrack, borderRadius: 2,
                    marginTop: 4, overflow: 'hidden', maxWidth: 200,
                  }}>
                    <div style={{
                      height: '100%', width: `${pct}%`,
                      background: theme.accent.purple, borderRadius: 2,
                      transition: 'width 0.5s',
                    }} />
                  </div>
                </div>
                <div style={{ fontSize: 11, fontFamily: theme.font.mono, color: theme.accent.amber }}>
                  {r.quartersLeft}Q left
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Recent Log */}
      <div style={{
        background: theme.bg.card, border: `1px solid ${theme.border.default}`,
        borderRadius: 8, padding: 14, marginTop: 16,
      }}>
        <div style={{
          fontSize: 11, textTransform: 'uppercase', letterSpacing: 1,
          color: theme.text.muted, fontFamily: theme.font.mono, marginBottom: 10,
        }}>Recent Events</div>
        {state.log.slice(-5).reverse().map((entry, i) => {
          const typeColor = entry.type === 'success' ? theme.accent.green
            : entry.type === 'danger' ? theme.accent.red
            : entry.type === 'warning' ? theme.accent.amber
            : theme.text.secondary;
          return (
            <div key={i} style={{
              padding: '4px 0', fontSize: 12, color: typeColor,
              borderBottom: i < 4 ? `1px solid ${theme.bg.barTrack}` : 'none',
            }}>
              {entry.text}
            </div>
          );
        })}
      </div>
    </div>
  );
}
