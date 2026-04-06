import { theme } from '../styles/theme';
import { useGameStore } from '../hooks/useGameStore';
import { StatBar } from './ui/StatBar';

export function CompeteView() {
  const state = useGameStore();
  const fin = state.financials;
  const playerHospitals = state.hospitals.filter(h => h.currentProvider === 'player');

  // Market share visualization
  const totalMarketRev = fin.revenue + state.competitors.reduce((s, c) => s + c.revenue, 0);
  const playerShare = totalMarketRev > 0 ? (fin.revenue / totalMarketRev * 100) : 0;

  return (
    <div>
      <div style={{
        fontSize: 11, textTransform: 'uppercase', letterSpacing: 1,
        color: theme.text.muted, fontFamily: theme.font.mono, marginBottom: 14,
      }}>Competitive Landscape</div>

      {/* Market Share Bar */}
      <div style={{
        background: theme.bg.card, border: `1px solid ${theme.border.default}`,
        borderRadius: 8, padding: 14, marginBottom: 16,
      }}>
        <div style={{
          fontSize: 10, textTransform: 'uppercase', letterSpacing: 1,
          color: theme.text.muted, fontFamily: theme.font.mono, marginBottom: 8,
        }}>Market Share by Revenue</div>
        <div style={{
          display: 'flex', height: 24, borderRadius: 6, overflow: 'hidden',
          background: theme.bg.barTrack,
        }}>
          <div style={{
            width: `${playerShare}%`, background: theme.accent.blue,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 9, fontWeight: 600, color: '#fff',
            transition: 'width 0.5s',
            minWidth: playerShare > 3 ? 30 : 0,
          }}>
            {playerShare > 5 ? `RP ${Math.round(playerShare)}%` : ''}
          </div>
          {state.competitors.map(c => {
            const share = totalMarketRev > 0 ? (c.revenue / totalMarketRev * 100) : 0;
            return (
              <div key={c.id} style={{
                width: `${share}%`, background: c.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 9, fontWeight: 600, color: '#fff',
                transition: 'width 0.5s',
                minWidth: share > 3 ? 20 : 0,
              }}>
                {share > 6 ? `${Math.round(share)}%` : ''}
              </div>
            );
          })}
        </div>
        <div style={{
          display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap',
        }}>
          <span style={{ fontSize: 10, color: theme.accent.blue, fontFamily: theme.font.mono }}>
            ● RP {Math.round(playerShare)}%
          </span>
          {state.competitors.map(c => {
            const share = totalMarketRev > 0 ? (c.revenue / totalMarketRev * 100) : 0;
            return (
              <span key={c.id} style={{ fontSize: 10, color: c.color, fontFamily: theme.font.mono }}>
                ● {c.name.split(' ')[0]} {Math.round(share)}%
              </span>
            );
          })}
        </div>
      </div>

      {/* Player card */}
      <div style={{
        background: theme.bg.card, border: `2px solid ${theme.accent.blue}`,
        borderRadius: 10, padding: 14, marginBottom: 16,
      }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginBottom: 10,
        }}>
          <div>
            <span style={{ fontWeight: 700, fontSize: 16, color: theme.accent.blue }}>Radiology Partners</span>
            <span style={{ fontSize: 11, color: theme.text.muted, marginLeft: 8 }}>You</span>
          </div>
          <div style={{ fontSize: 15, fontWeight: 600, color: theme.accent.green }}>${fin.revenue}M</div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ flex: 1 }}><StatBar label="AI" value={state.aiCapability} max={100} color={theme.accent.blue} /></div>
          <div style={{ flex: 1 }}><StatBar label="Viewer" value={state.viewerQuality} max={100} color={theme.accent.purple} /></div>
          <div style={{ flex: 1 }}><StatBar label="Morale" value={state.radiologistMorale} max={100} color={theme.accent.green} /></div>
        </div>
        <div style={{
          fontSize: 10, color: theme.text.muted, fontFamily: theme.font.mono, marginTop: 6,
          display: 'flex', gap: 12, flexWrap: 'wrap',
        }}>
          <span>{state.radiologists} rads</span>
          <span>{playerHospitals.length} hospitals</span>
          <span>{state.activeRD.length} active R&D</span>
          <span>{state.completedRD.length} completed R&D</span>
          {state.irRevenue > 0 && <span style={{ color: theme.accent.green }}>IR: ${state.irRevenue}M</span>}
          {state.intlRevenue > 0 && <span style={{ color: theme.accent.green }}>Intl: ${state.intlRevenue}M</span>}
        </div>
      </div>

      {/* Competitor cards */}
      {state.competitors.map(c => {
        const cHospitals = state.hospitals.filter(h => h.currentProvider === c.id).length;
        return (
          <div key={c.id} style={{
            background: theme.bg.card, border: `1px solid ${theme.border.default}`,
            borderRadius: 8, padding: 12, marginBottom: 8,
          }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              marginBottom: 8,
            }}>
              <div>
                <span style={{ fontWeight: 600, color: c.color }}>{c.name}</span>
                <span style={{
                  fontSize: 10, color: theme.text.muted, marginLeft: 8,
                  fontFamily: theme.font.mono,
                }}>{c.focus}</span>
              </div>
              <span style={{ fontSize: 14, fontWeight: 500 }}>${c.revenue}M</span>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}><StatBar label="AI" value={c.aiCapability} max={100} color={c.color} /></div>
              <div style={{ flex: 1 }}><StatBar label="Viewer" value={c.viewerQuality} max={100} color={c.color} /></div>
              <div style={{ flex: 1 }}><StatBar label="Relationships" value={c.relationships} max={100} color={c.color} /></div>
            </div>
            <div style={{
              fontSize: 10, color: theme.text.muted, fontFamily: theme.font.mono, marginTop: 4,
            }}>
              {cHospitals} hospitals · {(c.growthRate * 100).toFixed(0)}% growth
            </div>
          </div>
        );
      })}
    </div>
  );
}
